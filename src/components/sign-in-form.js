import React, {useCallback, useEffect, useRef, useState} from 'react'
import {isReturnPath, onSignInElsewhere, requestSignInLink, resolveHomePath} from '../api/auth'
import validateEmail from '../utils/validate-email'
import {useAutoFocusRef} from '../utils/hooks/auto-focus-ref'
import {Button} from './ui/button'
import TurnstileCaptcha from './turnstile-captcha'

//the link takes a moment to arrive, and the server limits how many an address may request
const resendCooldown = 60_000

/**
 * Page the sign-in link should bring the user back to, when the form is shown in place of a dashboard page
 * @return {string|undefined}
 */
function resolveReturnPath() {
    const path = window.location.pathname + window.location.search
    return isReturnPath(path) ? path : undefined
}

/**
 * Whole seconds left until a moment, re-rendering every second until it comes
 * @param {number} until - Epoch ms
 * @return {number}
 */
function useSecondsLeft(until) {
    const [now, setNow] = useState(Date.now)
    useEffect(() => {
        setNow(Date.now())
        if (until <= Date.now())
            return
        const timer = setInterval(() => {
            const current = Date.now()
            setNow(current)
            if (current >= until) {
                clearInterval(timer)
            }
        }, 1000)
        return () => clearInterval(timer)
    }, [until])
    return Math.max(0, Math.ceil((until - now) / 1000))
}

/**
 * Passwordless sign-in: ask for an address and mail a link that signs in when opened.
 * Registering is the same - the first sign-in creates the account
 * @return {JSX.Element}
 */
export default function SignInForm() {
    const [email, setEmail] = useState('')
    const [sent, setSent] = useState(false)
    const [inProgress, setInProgress] = useState(false)
    //when the last link went out - "Send again" waits out the cooldown from then
    const [sentAt, setSentAt] = useState(0)
    //every link request spends one anti-bot token - the widget stays mounted to hand out the next one
    const [turnstileToken, setTurnstileToken] = useState('')
    const [turnstileFailed, setTurnstileFailed] = useState(false)
    const turnstile = useRef(null)
    const clearTurnstileToken = useCallback(() => setTurnstileToken(''), [])
    const markTurnstileFailed = useCallback(() => setTurnstileFailed(true), [])

    const isValid = validateEmail(email)

    const sendLink = useCallback(() => {
        setInProgress(true)
        return requestSignInLink(email, resolveReturnPath(), turnstileToken)
            .then(result => {
                if (result.error) {
                    notify({type: 'error', message: result.error})
                    return false
                }
                setSentAt(Date.now())
                return true
            })
            .finally(() => {
                setTurnstileToken('')
                turnstile.current?.reset()
                setInProgress(false)
            })
    }, [email, turnstileToken])

    const submit = useCallback(e => {
        e.preventDefault()
        if (!isValid || inProgress || !turnstileToken)
            return
        sendLink().then(setSent)
    }, [isValid, inProgress, turnstileToken, sendLink])

    const resend = useCallback(() => {
        sendLink().then(ok => ok && notify({type: 'success', message: 'Sign-in link sent again'}))
    }, [sendLink])

    const changeEmail = useCallback(e => setEmail(e.target.value.trim()), [])
    const editEmail = useCallback(e => {
        e.preventDefault()
        setSent(false)
    }, [])

    //the link is usually opened in another tab - this one follows it in
    useEffect(() => {
        if (!sent)
            return
        return onSignInElsewhere(() => window.location.assign(resolveReturnPath() || resolveHomePath()))
    }, [sent])

    const secondsLeft = useSecondsLeft(sentAt + resendCooldown)
    const awaitsTurnstile = !turnstileToken

    return <div className="w-100" style={{maxWidth: '25em'}}>
        {sent ? <>
            <h3>Check your inbox</h3>
            <p className="dimmed space">
                A sign-in link is on its way to <strong>{email}</strong>. It works once and expires in an hour.
            </p>
            <p className="dimmed text-small space">
                Open it in this browser and this page continues by itself. Nothing after a minute or two? Check the
                spam folder, or send it again.
            </p>
            <Button block outline disabled={inProgress || awaitsTurnstile || secondsLeft > 0} className="space"
                    onClick={resend}>
                {secondsLeft > 0 ? `Send again in ${secondsLeft}s` : 'Send again'}
            </Button>
            <p className="text-center dimmed">
                <a href="#" onClick={editEmail}>Use a different email</a>
            </p>
        </> : <form onSubmit={submit} noValidate>
            <h3>Sign in</h3>
            <p className="dimmed space">Access your partner account</p>
            <div className="double-space">
                <p className="label">Email</p>
                <input type="email" name="email" autoComplete="email" value={email} onChange={changeEmail}
                       disabled={inProgress} ref={useAutoFocusRef} className="styled-input"/>
            </div>
            <Button block type="submit" disabled={!isValid || inProgress || awaitsTurnstile} className="space">
                Send me a sign-in link
            </Button>
            <p className="text-center dimmed">
                No password needed. A new account will be created if you don't have one.
            </p>
        </form>}
        <TurnstileCaptcha ref={turnstile} action="sign-in-link" appearance="interaction-only" className="space"
                          onVerify={setTurnstileToken} onExpire={clearTurnstileToken} onError={markTurnstileFailed}/>
        {!!turnstileFailed && <div className="micro-space text-small color-red">
            Failed to load the anti-bot check. Please disable content blockers for this page and try again.
        </div>}
    </div>
}
