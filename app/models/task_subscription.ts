import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import User from '#models/user'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Task from '#models/task'

export default class TaskSubscription extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare taskId: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  // Relations
  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Task)
  declare task: BelongsTo<typeof Task>

  // Méthode statique pour vérifier si un utilisateur est déjà abonné
  static async isUserSubscribed(userId: number, taskId: number): Promise<boolean> {
    const subscription = await this.query()
      .where('user_id', userId)
      .where('task_id', taskId)
      .first()

    return !!subscription
  }

  // Méthode statique pour s'abonner à une tâche
  static async subscribeToTask(userId: number, taskId: number): Promise<TaskSubscription | null> {
    const isAlreadySubscribed = await this.isUserSubscribed(userId, taskId)

    if (isAlreadySubscribed) {
      return null
    }

    return await this.create({
      userId,
      taskId,
    })
  }

  // Méthode statique pour se désabonner d'une tâche
  static async unsubscribeFromTask(userId: number, taskId: number): Promise<boolean> {
    const subscription = await this.query()
      .where('user_id', userId)
      .where('task_id', taskId)
      .first()

    if (subscription) {
      await subscription.delete()
      return true
    }

    return false
  }
}
