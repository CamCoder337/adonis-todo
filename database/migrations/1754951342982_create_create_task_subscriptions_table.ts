import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'create_task_subscriptions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()

      // Clés étrangères
      table.integer('user_id').unsigned().notNullable()
      table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE')

      table.integer('task_id').unsigned().notNullable()
      table.foreign('task_id').references('id').inTable('create_tasks').onDelete('CASCADE')

      // Timestamps
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      // Contrainte unique pour éviter les doublons d'abonnement
      table.unique(['user_id', 'task_id'], 'task_subscriptions_user_task_unique')

      // Index pour améliorer les performances
      table.index(['user_id'], 'task_subscriptions_user_id_index')
      table.index(['task_id'], 'task_subscriptions_task_id_index')
      table.index(['created_at'], 'task_subscriptions_created_at_index')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
