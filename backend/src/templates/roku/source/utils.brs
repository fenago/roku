' ================================================================
' Utility Functions
' ================================================================

' Fetch content feed from API
function FetchContentFeed(feedUrl as String) as Object
    urlTransfer = CreateObject("roUrlTransfer")
    urlTransfer.SetUrl(feedUrl)
    urlTransfer.SetCertificatesFile("common:/certs/ca-bundle.crt")
    urlTransfer.InitClientCertificates()
    urlTransfer.EnablePeerVerification(false)
    urlTransfer.EnableHostVerification(false)

    response = urlTransfer.GetToString()

    if response <> ""
        jsonContent = ParseJson(response)
        return jsonContent
    else
        return invalid
    end if
end function

' Convert content feed to ContentNode
function ContentFeedToNodes(feedData as Object) as Object
    contentNode = CreateObject("roSGNode", "ContentNode")

    if feedData.categories <> invalid
        for each category in feedData.categories
            categoryNode = contentNode.createChild("ContentNode")
            categoryNode.title = category.name

            if category.items <> invalid
                for each item in category.items
                    itemNode = categoryNode.createChild("ContentNode")
                    itemNode.title = item.title
                    itemNode.description = item.description
                    itemNode.hdPosterUrl = item.thumbnail
                    itemNode.sdPosterUrl = item.thumbnail

                    ' Video stream info
                    itemNode.url = item.url
                    itemNode.streamFormat = "hls"

                    ' Additional metadata
                    if item.duration <> invalid
                        itemNode.length = item.duration
                    end if
                end for
            end if
        end for
    end if

    return contentNode
end function

' Get hex color as integer
function HexToInt(hexColor as String) as Integer
    ' Remove # if present
    if hexColor.left(1) = "#"
        hexColor = hexColor.mid(1)
    end if

    ' Convert hex to integer
    return Val(hexColor, 16)
end function
