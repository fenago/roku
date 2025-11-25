' ================================================================
' DetailsScreen Component Logic
' ================================================================

sub init()
    ' Get child nodes
    m.poster = m.top.findNode("poster")
    m.title = m.top.findNode("title")
    m.description = m.top.findNode("description")
    m.duration = m.top.findNode("duration")
    m.playButton = m.top.findNode("playButton")
    m.playButtonBg = m.top.findNode("playButtonBg")

    ' Set focus to play button
    m.playButtonBg.setFocus(true)
end sub

' Handle content set
sub onContentSet()
    content = m.top.content

    if content <> invalid
        ' Set poster image
        if content.hdPosterUrl <> invalid
            m.poster.uri = content.hdPosterUrl
        end if

        ' Set title
        if content.title <> invalid
            m.title.text = content.title
        end if

        ' Set description
        if content.description <> invalid
            m.description.text = content.description
        end if

        ' Set duration
        if content.length <> invalid
            minutes = int(content.length / 60)
            seconds = content.length mod 60
            m.duration.text = formatDuration(minutes, seconds)
        end if
    end if
end sub

' Format duration as MM:SS
function formatDuration(minutes as Integer, seconds as Integer) as String
    return StrI(minutes).Trim() + ":" + Right("0" + StrI(seconds).Trim(), 2)
end function

' Handle key events
function onKeyEvent(key as String, press as Boolean) as Boolean
    if press
        if key = "OK"
            ' Play button pressed
            m.top.playPressed = true
            return true
        end if
    end if

    return false
end function
