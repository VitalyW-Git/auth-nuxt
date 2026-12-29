import assert from 'node:assert/strict'
import test from 'node:test'
import { ref } from 'vue'
import axios from 'axios'
import { ClinicScheduleStore } from '../app/stores/ClinicScheduleStore.ts'
import { ClinicScheduleApi } from '../app/api/ClinicScheduleApi.ts'
import { ScheduleCalendar } from '../app/utils/ScheduleCalendar.ts'
const clinicConst = {id:'clinic-a',name:'Клиника А',timezone:'Pacific/Kiritimati',role:'ADMIN'}
const createStore = (overrides = {}) => {
 const api = {fetchClinics:async()=>[clinicConst,{...clinicConst,id:'clinic-b'}],fetchSchedule:async query=>({clinic:{...clinicConst,id:query.clinicId},appointments:[],dates:[query.date]}),createAppointment:async()=>({}),changeStatus:async()=>({}),reschedule:async()=>({}),...overrides}
 const state = ref({clinics:[],query:{clinicId:'',date:'',view:'day'},schedule:null})
 return {store:new ClinicScheduleStore(api,state),state,api}
}
const deferred = () => { let resolve,reject; const promise=new Promise((yes,no)=>{resolve=yes;reject=no}); return {promise,resolve,reject} }
test('Расписание живёт в экземпляре страницы и использует дату клиники', async()=>{
 const {store}=createStore()
 const {initialize}=store
 await initialize()
 assert.equal(store.state.value.query.date,new Intl.DateTimeFormat('sv-SE',{timeZone:clinicConst.timezone}).format(new Date()))
 const other=createStore()
 assert.equal(other.store.state.value.clinics.length,0)
})
test('Поздний ответ другой клиники не заменяет выбранное расписание',async()=>{
 const {store,api}=createStore(); await store.initialize()
 const old=deferred(); api.fetchSchedule=async q=>q.clinicId==='clinic-a'?old.promise:{clinic:{id:q.clinicId}}
 const loading=store.load()
 await store.selectClinic('clinic-b')
 old.resolve({clinic:{id:'clinic-a'}});await loading
 assert.equal(store.state.value.schedule.clinic.id,'clinic-b')
})
test('Очистка при уходе или выходе блокирует поздние ответы и инициализацию',async()=>{
 const pending=deferred();const {store}=createStore({fetchClinics:()=>pending.promise})
 const loading=store.initialize();store.clear();pending.resolve([clinicConst]);await loading
 assert.deepEqual(store.state.value.clinics,[])
 const second=createStore();await second.store.initialize();const stale=deferred();second.api.fetchSchedule=()=>stale.promise
 const reading=second.store.load();second.store.clear();stale.resolve({clinic:clinicConst});await reading
 assert.equal(second.store.state.value.schedule,null)
})
test('Сохранение не обновляет другую клинику; ошибки сохранения доходят до формы',async()=>{
 const write=deferred();const {store,api}=createStore({createAppointment:()=>write.promise});await store.initialize()
 const saving=store.createAppointment({});await store.selectClinic('clinic-b');write.resolve({id:'new'});await saving
 assert.equal(store.state.value.schedule.clinic.id,'clinic-b')
 const failure=new Error('Это время уже занято');api.changeStatus=async()=>{throw failure}
 await assert.rejects(store.changeStatus('id',1,'CONFIRMED'),error=>error===failure)
})
test('Сбой чтения после успешной записи не маскируется как неудачное создание',async()=>{
 const {store,api}=createStore();await store.initialize()
 api.fetchSchedule=async()=>{throw new Error('Сеть недоступна')}
 assert.equal(await store.createAppointment({}),false)
 assert.equal(store.state.value.schedule.clinic.id,'clinic-a')
})
test('API использует общий клиент и передаёт версию записи и локальные дату/время',async()=>{
 const requests=[];const client=axios.create({withCredentials:true,adapter:async config=>{requests.push(config);return {data:{},status:200,statusText:'OK',headers:{},config}}})
 const api=new ClinicScheduleApi(client)
 await api.fetchSchedule({clinicId:'clinic',date:'2027-01-11',view:'week'})
 await api.changeStatus('clinic','appointment',3,'CANCELLED')
 await api.reschedule('clinic','appointment',4,'2027-01-12','10:00')
 assert.deepEqual(requests[0].params,{date:'2027-01-11',view:'week'})
 assert.deepEqual(JSON.parse(requests[1].data),{version:3,status:'CANCELLED'})
 assert.deepEqual(JSON.parse(requests[2].data),{version:4,date:'2027-01-12',time:'10:00'})
 assert.ok(requests.every(config=>config.withCredentials))
})
test('Календарь сетки считает день клиники и переход месяца независимо от зоны браузера',()=>{
 assert.deepEqual(ScheduleCalendar.getLocal('2027-01-10T22:30:00Z','Europe/Moscow'),{date:'2027-01-11',time:'01:30',minutes:90})
 assert.equal(ScheduleCalendar.shiftDate('2028-02-28',2),'2028-03-01')
})
