import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'create_notifications'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()

      // Clé étrangère vers la table users
      table.integer('user_id').unsigned().notNullable()
      table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE')

      // Contenu de la notification
      table.text('message').notNullable()

      // Type de notification avec enum
      table
        .enum('type', ['task_updated', 'task_completed', 'task_deleted', 'new_subscriber'])
        .notNullable()

      // Statut de lecture
      table.boolean('is_read').defaultTo(false).notNullable()

      // Référence optionnelle vers une tâche
      table.integer('related_task_id').unsigned().nullable()
      table.foreign('related_task_id').references('id').inTable('create_tasks').onDelete('CASCADE')

      // Timestamps
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      // Index pour améliorer les performances
      table.index(['user_id'], 'notifications_user_id_index')
      table.index(['is_read'], 'notifications_is_read_index')
      table.index(['type'], 'notifications_type_index')
      table.index(['created_at'], 'notifications_created_at_index')
      table.index(['related_task_id'], 'notifications_related_task_index')
      table.index(['user_id', 'is_read'], 'notifications_user_read_index')
      table.index(['user_id', 'created_at'], 'notifications_user_date_index')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
