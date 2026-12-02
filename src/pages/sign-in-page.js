import React from 'react'
import {setPageMetadata} from '../utils/meta-tags-generator'
import SignInForm from '../components/sign-in-form'
import AuthScreenLayout from '../layout/auth-screen-layout'

export default function SignInPage() {
    setPageMetadata({
        title: 'Sign in',
        description: 'Account authorization form.'
    })

    return <AuthScreenLayout>
        <SignInForm/>
    </AuthScreenLayout>
}
