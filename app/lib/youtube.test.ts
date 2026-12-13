import {describe, expect, it} from "vitest"

import {
    getCanonicalYouTubeUrl,
    getYouTubeUrlType,
    isYouTubeMix,
} from "./youtube"

describe("isYouTubeMix", () => {
    it.each(["https://www.youtube.com/playlist?list=RDabc123"])(
        "identifies a YouTube Mix URL: %s",
        url => {
            expect(isYouTubeMix(url)).toBe(true)
        },
    )

    it.each([
        "https://www.youtube.com/playlist?list=PL123",
        "https://www.youtube.com/watch?v=abc123&list=PL123&start_radio=1",
        "https://www.youtube.com/watch?v=abc123",
        "not a URL",
    ])("does not identify a non-Mix URL: %s", url => {
        expect(isYouTubeMix(url)).toBe(false)
    })
})

describe("getYouTubeUrlType", () => {
    it.each([
        "https://www.youtube.com/watch?v=abc123",
        "https://youtube.com/watch?v=abc123",
        "https://m.youtube.com/watch?v=abc123",
        "https://youtu.be/abc123",
    ])("identifies a video URL: %s", url => {
        expect(getYouTubeUrlType(url)).toBe("video")
    })

    it.each([
        "https://www.youtube.com/playlist?list=PL123",
        "https://www.youtube.com/watch?v=abc123&list=PL123",
        "https://youtu.be/abc123?list=PL123",
        "https://music.youtube.com/browse/MPREb_example",
    ])("identifies a playlist URL: %s", url => {
        expect(getYouTubeUrlType(url)).toBe("playlist")
    })

    it.each([
        "",
        "not a URL",
        "https://example.com/watch?v=abc123",
        "https://www.youtube.com/",
        "https://www.youtube.com/watch",
        "https://www.youtube.com/shorts/abc123",
    ])("returns unknown for an unsupported URL: %s", url => {
        expect(getYouTubeUrlType(url)).toBe("unknown")
    })
})

describe("getCanonicalYouTubeUrl", () => {
    it.each([
        "https://www.youtube.com/watch?v=abc123&t=30&feature=share",
        "https://youtu.be/abc123?t=30",
    ])("canonicalizes a video URL: %s", url => {
        expect(getCanonicalYouTubeUrl(url)).toBe(
            "https://www.youtube.com/watch?v=abc123",
        )
    })

    it.each([
        "https://www.youtube.com/playlist?list=PL123&si=tracking",
        "https://www.youtube.com/watch?v=abc123&list=PL123&index=2",
    ])("canonicalizes a playlist URL: %s", url => {
        expect(getCanonicalYouTubeUrl(url)).toBe(
            "https://www.youtube.com/playlist?list=PL123",
        )
    })

    it("preserves an unsupported URL", () => {
        expect(getCanonicalYouTubeUrl("https://example.com/video")).toBe(
            "https://example.com/video",
        )
    })

    it("preserves a YouTube Music album URL", () => {
        const url = "https://music.youtube.com/browse/MPREb_example"
        expect(getCanonicalYouTubeUrl(url)).toBe(url)
    })

    it("rejects radio links without a video ID on a YouTube watch page", () => {
        for (const url of [
            "https://music.youtube.com/watch?v=&list=RDabc123",
            "https://music.youtube.com/watch?v=%20&list=RDabc123",
            "https://www.youtube.com/playlist?v=abc123&list=RDabc123",
        ]) {
            expect(isYouTubeMix(url)).toBe(true)
            expect(getYouTubeUrlType(url)).toBe("playlist")
        }
    })

    it("canonicalizes a radio song link as a video", () => {
        const url = "https://music.youtube.com/watch?v=abc123&list=RDabc123"
        expect(getYouTubeUrlType(url)).toBe("video")
        expect(getCanonicalYouTubeUrl(url)).toBe(
            "https://www.youtube.com/watch?v=abc123",
        )
        expect(isYouTubeMix(url)).toBe(false)
    })
})
