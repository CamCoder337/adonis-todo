import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import User from '#models/user'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Task from '#models/task'
import TaskSubscription from '#models/task_subscription'

export enum NotificationType {
  TASK_UPDATED = 'task_updated',
  TASK_COMPLETED = 'task_completed',
  TASK_DELETED = 'task_deleted',
  NEW_SUBSCRIBER = 'new_subscriber',
}

export class Notification extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare message: string

  @column()
  declare type: NotificationType

  @column()
  declare isRead: boolean

  @column()
  declare relatedTaskId: number | null

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  // Relations
  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  @belongsTo(() => Task)
  declare relatedTask: BelongsTo<typeof Task>

  // Méthode pour marquer comme lu
  async markAsRead(): Promise<void> {
    this.isRead = true
    await this.save()
  }

  // Méthode statique pour créer une notification
  static async createNotification(
    userId: number,
    message: string,
    type: NotificationType,
    relatedTaskId?: number
  ): Promise<Notification> {
    return await this.create({
      userId,
      message,
      type,
      relatedTaskId,
      isRead: false,
    })
  }

  // Méthode statique pour notifier tous les abonnés d'une tâche
  static async notifyTaskSubscribers(
    taskId: number,
    message: string,
    type: NotificationType,
    excludeUserId?: number
  ): Promise<void> {
    const subscriptions = await TaskSubscription.query()
      .where('task_id', taskId)
      .if(excludeUserId, (query) => {
        return query.where('user_id', '!=', excludeUserId!)
      })

    const notifications = subscriptions.map((subscription) => ({
      userId: subscription.userId,
      message,
      type,
      relatedTaskId: taskId,
      isRead: false,
    }))

    if (notifications.length > 0) {
      await this.createMany(notifications)
    }
  }

  // Méthode statique pour obtenir les notifications non lues d'un utilisateur
  static async getUnreadNotifications(userId: number): Promise<Notification[]> {
    return this.query()
      .where('user_id', userId)
      .where('is_read', false)
      .orderBy('created_at', 'desc')
      .preload('relatedTask')
  }

  // Méthode statique pour marquer toutes les notifications comme lues
  static async markAllAsRead(userId: number): Promise<void> {
    await this.query().where('user_id', userId).where('is_read', false).update({ is_read: true })
  }
}
