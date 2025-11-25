' ================================================================
' MainScene Component Logic
' ================================================================

sub init()
    m.top.setFocus(true)

    ' Get child components
    m.contentGrid = m.top.findNode("contentGrid")
    m.videoPlayer = m.top.findNode("videoPlayer")
    m.detailsScreen = m.top.findNode("detailsScreen")
    m.loadingSpinner = m.top.findNode("loadingSpinner")
    m.background = m.top.findNode("background")

    ' Load configuration
    m.config = GetChannelConfig()

    ' Set background color
    if m.config.primaryColor <> invalid
        m.background.color = HexToInt(m.config.primaryColor)
    end if

    ' Load content
    loadContent()

    ' Set up observers
    m.contentGrid.observeField("itemSelected", "onContentSelected")
    m.videoPlayer.observeField("state", "onVideoStateChange")
    m.detailsScreen.observeField("playPressed", "onPlayPressed")
end sub

' Load content from feed
sub loadContent()
    m.loadingSpinner.visible = true
    m.contentGrid.visible = false

    ' Fetch content feed
    feedData = FetchContentFeed(m.config.feedUrl)

    if feedData <> invalid
        ' Convert feed to content nodes
        contentNode = ContentFeedToNodes(feedData)

        ' Set content on grid
        m.contentGrid.content = contentNode
        m.contentGrid.visible = true
        m.contentGrid.setFocus(true)
    else
        ' Show error message
        print "Failed to load content feed"
    end if

    m.loadingSpinner.visible = false
end sub

' Handle content item selection
sub onContentSelected(event as Object)
    selectedIndex = event.getData()
    selectedItem = m.contentGrid.content.getChild(selectedIndex)

    if selectedItem <> invalid
        ' Show details screen
        m.detailsScreen.content = selectedItem
        m.detailsScreen.visible = true
        m.detailsScreen.setFocus(true)
        m.contentGrid.visible = false
    end if
end sub

' Handle play button press from details screen
sub onPlayPressed(event as Object)
    content = m.detailsScreen.content

    if content <> invalid
        ' Hide details, show video player
        m.detailsScreen.visible = false
        m.videoPlayer.visible = true
        m.videoPlayer.content = content
        m.videoPlayer.control = "play"
        m.videoPlayer.setFocus(true)
    end if
end sub

' Handle video player state changes
sub onVideoStateChange(event as Object)
    state = event.getData()

    ' If video finished or stopped, return to content grid
    if state = "finished" or state = "stopped"
        m.videoPlayer.visible = false
        m.videoPlayer.control = "stop"
        m.contentGrid.visible = true
        m.contentGrid.setFocus(true)
    end if
end sub

' Handle back button press
function onKeyEvent(key as String, press as Boolean) as Boolean
    if press
        if key = "back"
            ' If video is playing, stop it
            if m.videoPlayer.visible
                m.videoPlayer.control = "stop"
                m.videoPlayer.visible = false
                m.contentGrid.visible = true
                m.contentGrid.setFocus(true)
                return true
            end if

            ' If details screen is visible, go back to grid
            if m.detailsScreen.visible
                m.detailsScreen.visible = false
                m.contentGrid.visible = true
                m.contentGrid.setFocus(true)
                return true
            end if
        end if
    end if

    return false
end function
