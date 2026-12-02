import {jwtDecode} from 'jwt-decode'
import {performApiCall} from './api-call'

const authKey = 'auth'

export function getAuth() {
    const token = getJwt()
    if (!token)
        return null
    const parsed = parseJwt(token)
    if (!checkJwt(parsed)) {
        logout()
        return null
    }
    return {
        inactive: parsed.inactive,
        id: parsed.id,
        roles: parsed.roles,
        email: parsed.email
    }
}

export function logout() {
    localStorage.removeItem(authKey)
}

export function authenticate(token) {
    if (!token || !checkJwt(token))
        return false
    localStorage.setItem(authKey, token)
    return true
}

/**
 * Ask the server to mail a single-use sign-in link
 * @param {string} email
 * @param {string} [returnTo] - Dashboard page to open once signed in
 * @param {string} turnstileToken - Anti-bot token, spent by the request
 * @return {Promise<{ok: number}|{error: string, status: number}>}
 */
export function requestSignInLink(email, returnTo, turnstileToken) {
    return performApiCall('auth/link', {method: 'POST', auth: false, params: {email, returnTo, turnstileToken}})
}

/**
 * End every session of the account, the current one included
 * @return {Promise<{ok: number}|{error: string, status: number}>}
 */
export function signOutEverywhere() {
    return performApiCall('partner/sign-out-everywhere', {method: 'POST', params: {}})
}

/**
 * Tell when a session is opened in another tab of this browser
 * @param {function} callback
 * @return {function} - Stops listening
 */
export function onSignInElsewhere(callback) {
    const listener = e => {
        if (e.key === authKey && e.newValue) {
            callback()
        }
    }
    window.addEventListener('storage', listener)
    return () => window.removeEventListener('storage', listener)
}

/**
 * Exchange the token from a sign-in link for a session
 * @param {string} token
 * @return {Promise<{authenticated: boolean, error?: string}>}
 */
export async function signInWithLink(token) {
    const result = await performApiCall('auth/verify', {method: 'POST', auth: false, params: {token}})
    if (result.error)
        return {authenticated: false, error: result.error}
    return {authenticated: authenticate(result.accessToken)}
}

/**
 * Where a signed-in account lands by default
 * @return {string}
 */
export function resolveHomePath() {
    return getAuth()?.roles?.includes('admin') ? '/admin/' : '/account/'
}

/**
 * Only dashboard pages are followed after signing in - the server checks the same before it mails one
 * @param {string} path
 * @return {boolean}
 */
export function isReturnPath(path) {
    return typeof path === 'string' && path.length <= 500 && /^\/(account|admin)([/?]|$)/.test(path)
}

function checkJwt(token) {
    if (typeof token === 'string') {
        token = parseJwt(token)
    }
    return token.exp > new Date().getTime() / 1000
}

export function parseJwt(token) {
    return jwtDecode(token)
}

export function getJwt() {
    return localStorage.getItem(authKey)
}
