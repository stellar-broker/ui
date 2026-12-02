import React from 'react'
import {Redirect} from 'react-router'
import {getAuth, resolveHomePath} from '../api/auth'
import SignInPage from '../pages/sign-in-page'

/**
 * Show the nested pages to an account with the given role, and the sign-in form to everyone else.
 * The sign-in link brings the user back to the page the form was shown on
 * @param {{role: string, children: JSX.Element}} props
 * @return {JSX.Element}
 */
export default function AuthLayout({role, children}) {
    const auth = getAuth()
    if (!auth || auth.inactive)
        return <SignInPage/>
    //signed in, but this section belongs to another role
    if (!auth.roles?.includes(role))
        return <Redirect to={resolveHomePath()}/>

    return <>{children}</>
}
