import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'create_tasks'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').primary()

      // Données de la tâche
      table.string('title', 255).notNullable()
      table.text('description').nullable()
      table.boolean('is_completed').defaultTo(false).notNullable()
      table.boolean('is_public').defaultTo(false).notNullable()

      // Clé étrangère vers la table users
      table.integer('user_id').unsigned().notNullable()
      table.foreign('user_id').references('id').inTable('users').onDelete('CASCADE')

      // Timestamps
      table.timestamp('created_at', { useTz: true }).notNullable()
      table.timestamp('updated_at', { useTz: true }).notNullable()

      // Index pour améliorer les performances des requêtes
      table.index(['user_id'], 'tasks_user_id_index')
      table.index(['is_public'], 'tasks_is_public_index')
      table.index(['is_completed'], 'tasks_is_completed_index')
      table.index(['created_at'], 'tasks_created_at_index')
      table.index(['user_id', 'is_completed'], 'tasks_user_completion_index')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
