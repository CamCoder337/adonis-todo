import type { HttpContext } from '@adonisjs/core/http'
import Task from '#models/task'
import { createTaskValidator, updateTaskValidator } from '#validators/create_task'
import { Notification, NotificationType } from '#models/notification'

export default class TasksController {
  // Récupérer toutes les tâches (publiques + privées de l'utilisateur connecté)
  async index({ auth, request }: HttpContext) {
    const user = auth.user!
    const page = request.input('page', 1)
    const limit = request.input('limit', 10)

    const tasks = await Task.query()
      .where((query) => {
        query.where('is_public', true).orWhere('user_id', user.id)
      })
      .preload('owner')
      .orderBy('created_at', 'desc')
      .paginate(page, limit)

    return tasks
  }

  // Récupérer une tâche spécifique
  async show({ auth, params }: HttpContext) {
    const user = auth.user!
    const task = await Task.query()
      .where('id', params.id)
      .preload('owner')
      .preload('subscribers')
      .firstOrFail()

    if (!task.canBeViewedBy(user.id)) {
      return { error: 'Accès non autorisé', status: 403 }
    }

    return task
  }

  // Créer une nouvelle tâche
  async store({ auth, request }: HttpContext) {
    const user = auth.user!
    const payload = await request.validateUsing(createTaskValidator)

    const task = await Task.create({
      ...payload,
      userId: user.id,
    })

    await task.load('owner')
    return task
  }

  // Mettre à jour une tâche
  async update({ auth, params, request }: HttpContext) {
    const user = auth.user!
    const task = await Task.findOrFail(params.id)

    if (!task.canBeEditedBy(user.id)) {
      return { error: 'Accès non autorisé', status: 403 }
    }

    const oldTask = { ...task.toJSON() }
    const payload = await request.validateUsing(updateTaskValidator)
    task.merge(payload)
    await task.save()

    // Notifier les abonnés des modifications
    if (task.isPublic) {
      await task.load('subscriptions', (query) => {
        query.preload('user')
      })

      const changes = []
      if (oldTask.title !== task.title) changes.push('titre')
      if (oldTask.description !== task.description) changes.push('description')
      if (oldTask.isCompleted !== task.isCompleted)
        changes.push(task.isCompleted ? 'marquée comme terminée' : 'marquée comme non terminée')

      if (changes.length > 0 && task.subscriptions.length > 0) {
        const message = `La tâche "${task.title}" a été mise à jour: ${changes.join(', ')}`

        for (const subscription of task.subscriptions) {
          await Notification.create({
            userId: subscription.userId,
            message,
            type: NotificationType.TASK_UPDATED,
            relatedTaskId: task.id,
          })
        }
      }
    }

    await task.load('owner')
    return task
  }

  // Supprimer une tâche
  async destroy({ auth, params }: HttpContext) {
    const user = auth.user!
    const task = await Task.findOrFail(params.id)

    if (!task.canBeEditedBy(user.id)) {
      return { error: 'Accès non autorisé', status: 403 }
    }

    // Notifier les abonnés avant suppression
    if (task.isPublic) {
      await task.load('subscriptions')
      if (task.subscriptions.length > 0) {
        const message = `La tâche "${task.title}" à laquelle vous étiez abonné a été supprimée`
        for (const subscription of task.subscriptions) {
          await Notification.create({
            userId: subscription.userId,
            message,
            type: NotificationType.TASK_DELETED,
            relatedTaskId: null, // Tâche supprimée, plus de référence
          })
        }
      }
    }

    await task.delete()
    return { message: 'Tâche supprimée avec succès' }
  }

  // Récupérer les tâches publiques seulement
  async public({ request }: HttpContext) {
    const page = request.input('page', 1)
    const limit = request.input('limit', 10)

    const tasks = await Task.query()
      .where('is_public', true)
      .preload('owner')
      .orderBy('created_at', 'desc')
      .paginate(page, limit)

    return tasks
  }

  // Récupérer mes tâches seulement
  async mine({ auth, request }: HttpContext) {
    const user = auth.user!
    const page = request.input('page', 1)
    const limit = request.input('limit', 10)

    const tasks = await Task.query()
      .where('user_id', user.id)
      .preload('owner')
      .orderBy('created_at', 'desc')
      .paginate(page, limit)

    return tasks
  }
}
