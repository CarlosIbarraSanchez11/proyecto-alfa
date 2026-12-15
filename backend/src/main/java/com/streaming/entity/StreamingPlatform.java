package com.streaming.entity;

public enum StreamingPlatform {
    NETFLIX("Netflix"),
    DISNEY_PLUS("Disney+"),
    MAX("Max"),
    SPOTIFY("Spotify"),
    PRIME_VIDEO("Prime Video"),
    CRUNCHYROLL("Crunchyroll"),
    YOUTUBE_PREMIUM("YouTube Premium"),
    APPLE_TV("Apple TV+"),
    PARAMOUNT_PLUS("Paramount+"),
    OTHER("Otra");

    private final String displayName;

    StreamingPlatform(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
