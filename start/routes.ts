import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import ReminderService from '#services/reminder_service'

ReminderService.start()

const PagesController = () => import('#controllers/pages_controller')
const HealthController = () => import('#controllers/health_controller')
const SetupStatusController = () => import('#controllers/setup_status_controller')
const SetupStoreController = () => import('#controllers/setup_store_controller')
const SessionStoreController = () => import('#controllers/session_store_controller')
const SessionDeleteController = () => import('#controllers/session_delete_controller')

router.get('/health', [HealthController, 'handle'])
router.get('/', [PagesController, 'home'])
router.get('/setup', [PagesController, 'setup'])
router.get('/login', [PagesController, 'login']).use(middleware.guest())
router.get('/api/setup', [SetupStatusController, 'handle'])
router.post('/api/setup', [SetupStoreController, 'handle'])
router.post('/api/login', [SessionStoreController, 'handle'])
router.post('/api/logout', [SessionDeleteController, 'handle'])

router
  .group(() => {
    router.get('/staff', [PagesController, 'staff']).as('staff.home')
    router.get('/staff/customers/new', [PagesController, 'newCustomer']).as('staff.customers.new')
    router.get('/staff/customers/:id', [PagesController, 'editCustomer']).as('staff.customers.edit')
    router.get('/staff/services/new', [PagesController, 'newService']).as('staff.services.new')
    router.get('/staff/services/:id', [PagesController, 'editService']).as('staff.services.edit')
    router.get('/staff/staff/new', [PagesController, 'newStaff']).as('staff.staff.new')
    router.get('/staff/staff/:id', [PagesController, 'editStaff']).as('staff.staff.edit')
    router.get('/staff/:page', [PagesController, 'staff']).as('staff.page')

    router.get('/staff/api/services', [
      () => import('#controllers/services_list_controller'),
      'handle',
    ])
    router.post('/staff/api/services', [
      () => import('#controllers/services_store_controller'),
      'handle',
    ])
    router.put('/staff/api/services/:id', [
      () => import('#controllers/services_update_controller'),
      'handle',
    ])
    router.post('/staff/api/services/:id/archive', [
      () => import('#controllers/services_archive_controller'),
      'handle',
    ])

    router.get('/staff/api/customers', [
      () => import('#controllers/customers_list_controller'),
      'handle',
    ])
    router.post('/staff/api/customers', [
      () => import('#controllers/customers_store_controller'),
      'handle',
    ])
    router.put('/staff/api/customers/:id', [
      () => import('#controllers/customers_update_controller'),
      'handle',
    ])
    router.post('/staff/api/customers/:id/archive', [
      () => import('#controllers/customers_archive_controller'),
      'handle',
    ])

    router.get('/staff/api/staff', [() => import('#controllers/staff_list_controller'), 'handle'])
    router.post('/staff/api/staff', [() => import('#controllers/staff_store_controller'), 'handle'])
    router.put('/staff/api/staff/:id', [
      () => import('#controllers/staff_update_controller'),
      'handle',
    ])
    router.get('/staff/api/appointments', [
      () => import('#controllers/appointments_list_controller'),
      'handle',
    ])
    router.post('/staff/api/appointments', [
      () => import('#controllers/appointments_store_controller'),
      'handle',
    ])
    router.put('/staff/api/appointments/:id', [
      () => import('#controllers/appointments_update_controller'),
      'handle',
    ])
    router.delete('/staff/api/appointments/:id', [
      () => import('#controllers/appointments_delete_controller'),
      'handle',
    ])

    router.get('/staff/api/business', [
      () => import('#controllers/business_show_controller'),
      'handle',
    ])
    router.put('/staff/api/business', [
      () => import('#controllers/business_update_controller'),
      'handle',
    ])
    router.put('/staff/api/hours', [() => import('#controllers/hours_update_controller'), 'handle'])
    router.put('/staff/api/calendar-settings', [
      () => import('#controllers/calendar_settings_update_controller'),
      'handle',
    ])
    router.get('/staff/api/integrations', [
      () => import('#controllers/integrations_show_controller'),
      'handle',
    ])
    router.put('/staff/api/integrations', [
      () => import('#controllers/integrations_update_controller'),
      'handle',
    ])
    router.post('/staff/api/messages', [
      () => import('#controllers/messages_store_controller'),
      'handle',
    ])
  })
  .use(middleware.auth({ guards: ['staff'] }))
