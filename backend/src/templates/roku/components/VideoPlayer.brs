' ================================================================
' VideoPlayer Component Logic
' ================================================================

sub init()
    m.video = m.top.findNode("video")
    m.video.observeField("state", "onVideoStateChange")
    m.video.observeField("position", "onPositionChange")
end sub

' Handle content set
sub onContentSet()
    if m.top.content <> invalid
        m.video.content = m.top.content
        m.video.setFocus(true)
    end if
end sub

' Handle control commands
sub onControlChange()
    control = m.top.control

    if control = "play"
        m.video.control = "play"
    else if control = "pause"
        m.video.control = "pause"
    else if control = "stop"
        m.video.control = "stop"
    else if control = "resume"
        m.video.control = "resume"
    end if
end sub

' Handle video state changes
sub onVideoStateChange()
    state = m.video.state
    m.top.state = state

    if state = "finished"
        ' Video finished playing
        print "Video finished"
    else if state = "error"
        ' Video playback error
        print "Video error"
    end if
end sub

' Handle position changes for analytics
sub onPositionChange()
    position = m.video.position
    duration = m.video.duration

    ' Could send analytics here
    ' Example: Track when user reaches 25%, 50%, 75%, 100%
end sub
