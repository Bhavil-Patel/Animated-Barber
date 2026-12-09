import React from 'react'
import Hero from '../Sections/Hero'
import Services from '../Sections/Services'

function Layout({ onHeaderThemeChange }) {
    return (
        <div>
            <Hero />
            <Services onHeaderThemeChange={onHeaderThemeChange} />
        </div>
    )
}

export default Layout