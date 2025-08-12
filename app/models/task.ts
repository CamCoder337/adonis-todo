import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column, hasMany, manyToMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany, ManyToMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import { Notification } from '#models/notification'
import TaskSubscription from '#models/task_subscription'

export default class Task extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare title: string

  @column()
  declare description: string | null

  @column()
  declare isCompleted: boolean

  @column()
  declare isPublic: boolean

  @column()
  declare userId: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  // Relations
  @belongsTo(() => User)
  declare owner: BelongsTo<typeof User>

  @hasMany(() => TaskSubscription)
  declare subscriptions: HasMany<typeof TaskSubscription>

  @hasMany(() => Notification)
  declare notifications: HasMany<typeof Notification>

  @manyToMany(() => User, {
    pivotTable: 'task_subscriptions',
    localKey: 'id',
    pivotForeignKey: 'task_id',
    relatedKey: 'id',
    pivotRelatedForeignKey: 'user_id',
  })
  declare subscribers: ManyToMany<typeof User>

  // Méthode pour vérifier si un utilisateur peut voir cette tâche
  canBeViewedBy(userId: number): boolean {
    return this.isPublic || this.userId === userId
  }

  // Méthode pour vérifier si un utilisateur peut modifier cette tâche
  canBeEditedBy(userId: number): boolean {
    return this.userId === userId
  }
}
