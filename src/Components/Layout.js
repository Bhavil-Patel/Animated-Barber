import React from 'react'
import Hero from '../Sections/Hero'
import Services from '../Sections/Services'
import Club from '../Sections/Club'

function Layout({ onHeaderThemeChange }) {
    return (
        <div>
            <Hero />
            <Services onHeaderThemeChange={onHeaderThemeChange} />
            <Club />
        </div>
    )
}

export default Layout