import React, {useCallback, useState} from 'react'
import {navigation} from '../../utils/navigation'
import {logout, signOutEverywhere} from '../../api/auth'
import {Button} from '../../components/ui/button'
import {Dialog} from '../../components/ui/dialog'

/**
 * Ends every session of the account, in every browser
 * @return {JSX.Element}
 */
export default function SignOutEverywhereView() {
    const [isOpen, setIsOpen] = useState(false)
    const [inProgress, setInProgress] = useState(false)

    const toggleDialog = useCallback(e => {
        e?.preventDefault()
        setIsOpen(prev => !prev)
    }, [])

    const confirm = useCallback(() => {
        setInProgress(true)
        signOutEverywhere()
            .then(result => {
                if (result.error)
                    return notify({type: 'error', message: 'Failed to sign out everywhere. ' + result.error})
                logout()
                navigation.navigate('/')
                notify({type: 'success', message: 'Signed out everywhere'})
            })
            .finally(() => setInProgress(false))
    }, [])

    return <>
        <div>
            <a href="#" onClick={toggleDialog} className="text-tiny">
                <i className="icon-cross-circle"/>&nbsp;&nbsp;
                Sign out everywhere
            </a>
        </div>
        <Dialog dialogOpen={isOpen} className="text-left">
            <div className="micro-space">
                <h5>Sign out everywhere</h5>
            </div>
            <div className="space">
                Every browser signed in to this account, this one included, has to sign in again.
                Your API keys keep working.
            </div>
            <div className="row">
                <div className="column column-33 column-offset-33">
                    <Button outline block disabled={inProgress} onClick={toggleDialog}>Cancel</Button>
                </div>
                <div className="column column-33">
                    <Button block outline disabled={inProgress} className="alert" onClick={confirm}>Sign out</Button>
                </div>
            </div>
        </Dialog>
    </>
}
