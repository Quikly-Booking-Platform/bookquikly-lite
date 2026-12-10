import Setting from '#models/setting'
import Correspondence from '#models/correspondence'

export default class SettingRepository {
  static find(businessId: string, key: string) {
    return Setting.query().where('business_id', businessId).where('key', key).first()
  }

  static async upsert(businessId: string, key: string, valueEncrypted: string) {
    const existing = await this.find(businessId, key)
    if (existing) {
      existing.valueEncrypted = valueEncrypted
      await existing.save()
      return existing
    }
    return Setting.create({ businessId, key, valueEncrypted })
  }

  static createCorrespondence(payload: Partial<Correspondence>) {
    return Correspondence.create(payload)
  }
}
