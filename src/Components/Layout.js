import React from 'react'
import Hero from '../Sections/Hero'
import Services from '../Sections/Services'
import Club from '../Sections/Club'

function Layout({ onHeaderThemeChange, onVideoProgress, onVideoLoaded }) {
    return (
        <div>
            <Hero
                onVideoProgress={(progress) => onVideoProgress?.('hero', progress)}
                onVideoLoaded={() => onVideoLoaded?.('hero')}
            />
            <Services
                onHeaderThemeChange={onHeaderThemeChange}
                onVideoProgress={(progress) => onVideoProgress?.('services', progress)}
                onVideoLoaded={() => onVideoLoaded?.('services')}
            />
            <Club
                onVideoProgress={(progress) => onVideoProgress?.('club', progress)}
                onVideoLoaded={() => onVideoLoaded?.('club')}
            />
        </div>
    )
}

export default Layout