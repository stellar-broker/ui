import React from 'react'
import Logo from './logo'
import Footer from './footer'
import PageLayout from './page-layout'

/**
 * Two-column screen shared by the sign-in pages
 * @param {{children: JSX.Element}} props
 * @return {JSX.Element}
 */
export default function AuthScreenLayout({children}) {
    return <PageLayout compact>
        <div className="row row-no-padding dual-screen bg-color-white">
            <div className="column column-40">
                <div className="middle-layout">
                    <div className="space">
                        <Logo/>
                    </div>
                    {children}
                    <div className="space mobile-only"/>
                    <Footer/>
                </div>
            </div>
            <div className="column column-60 bg-color-primary flex-middle desktop-only overflow-hidden">
                <img src="/img/dashboard.png" className="promo" style={{maxHeight: '80vh'}} alt=""/>
            </div>
        </div>
    </PageLayout>
}
