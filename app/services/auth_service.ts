import { Exception } from '@adonisjs/core/exceptions'
import hash from '@adonisjs/core/services/hash'
import StaffRepository from '#repositories/staff_repository'

export default class AuthService {
  static async verify(email: string, password: string) {
    const staff = await StaffRepository.findByEmail(email.toLowerCase())
    if (!staff || !staff.isActive) {
      throw new Exception('Email or password is incorrect.', { status: 422 })
    }
    const ok = await hash.verify(staff.password, password)
    if (!ok) {
      throw new Exception('Email or password is incorrect.', { status: 422 })
    }
    return staff
  }
}
