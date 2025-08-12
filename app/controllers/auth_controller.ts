import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import vine from '@vinejs/vine'

export default class AuthController {
  // Inscription
  async register({ request }: HttpContext) {
    const registerValidator = vine.compile(
      vine.object({
        fullName: vine.string().trim().minLength(2).maxLength(100).optional(),
        email: vine.string().email().normalizeEmail(),
        password: vine.string().minLength(6),
      })
    )

    const payload = await request.validateUsing(registerValidator)

    // Vérifier si l'email existe déjà
    const existingUser = await User.findBy('email', payload.email)
    if (existingUser) {
      return { error: 'Cet email est déjà utilisé', status: 400 }
    }

    const user = await User.create(payload)
    const token = await User.accessTokens.create(user)

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
      token: token.value!.release(),
    }
  }

  // Connexion
  async login({ request }: HttpContext) {
    const loginValidator = vine.compile(
      vine.object({
        email: vine.string().email().normalizeEmail(),
        password: vine.string(),
      })
    )

    const { email, password } = await request.validateUsing(loginValidator)

    const user = await User.verifyCredentials(email, password)
    const token = await User.accessTokens.create(user)

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
      },
      token: token.value!.release(),
    }
  }

  // Déconnexion
  async logout({ auth }: HttpContext) {
    const user = auth.user!
    await User.accessTokens.delete(user, user.currentAccessToken.identifier)

    return { message: 'Déconnecté avec succès' }
  }

  // Informations utilisateur
  async me({ auth }: HttpContext) {
    const user = auth.user!

    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      createdAt: user.createdAt,
    }
  }
}
