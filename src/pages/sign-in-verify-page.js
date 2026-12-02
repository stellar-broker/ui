import React, {useEffect, useState} from 'react'
import {isReturnPath, resolveHomePath, signInWithLink} from '../api/auth'
import {navigation} from '../utils/navigation'
import {parseQuery} from '../utils/query'
import {setPageMetadata} from '../utils/meta-tags-generator'
import {Button} from '../components/ui/button'
import {Loader} from '../components/ui/loader'
import AuthScreenLayout from '../layout/auth-screen-layout'

//the token is single-use, so a repeated render must not spend it twice
let pendingSignIn = null

function signInOnce(token) {
    if (pendingSignIn?.token !== token) {
        pendingSignIn = {token, result: signInWithLink(token)}
    }
    return pendingSignIn.result
}

/**
 * Landing page for the link from a sign-in email
 * @return {JSX.Element}
 */
export default function SignInVerifyPage() {
    const [error, setError] = useState(null)

    setPageMetadata({
        title: 'Signing in',
        description: 'Account authorization.'
    })

    useEffect(() => {
        const {token, returnTo} = parseQuery()
        if (!token)
            return setError('This sign-in link is incomplete.')
        let active = true
        signInOnce(token).then(({authenticated, error}) => {
            if (!active)
                return
            if (!authenticated)
                return setError(error || 'Failed to sign in.')
            //replace the history entry, the spent token is of no use there
            navigation.navigate(isReturnPath(returnTo) ? returnTo : resolveHomePath(), true)
        })
        return () => {
            active = false
        }
    }, [])

    return <AuthScreenLayout>
        <div className="w-100" style={{maxWidth: '25em'}}>
            {error ? <>
                <h3>Sign-in link didn't work</h3>
                <p className="dimmed space">
                    {error} Links work once and expire in an hour - request a fresh one to continue.
                </p>
                <Button block href="/sign-in" className="space">Get a new link</Button>
            </> : <>
                <h3>Signing you in</h3>
                <p className="dimmed space">Just a moment...</p>
                <Loader/>
            </>}
        </div>
    </AuthScreenLayout>
}
