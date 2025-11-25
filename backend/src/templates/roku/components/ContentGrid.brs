' ================================================================
' ContentGrid Component Logic
' ================================================================

sub init()
    m.rowList = m.top.findNode("rowList")
    m.rowList.setFocus(true)
    m.rowList.observeField("rowItemSelected", "onItemSelected")
end sub

' Handle content change
sub onContentChange()
    m.rowList.content = m.top.content
end sub

' Handle item selection
sub onItemSelected(event as Object)
    rowItemSelected = event.getData()
    rowIndex = rowItemSelected[0]
    itemIndex = rowItemSelected[1]

    ' Get the selected item
    rowContent = m.rowList.content.getChild(rowIndex)
    if rowContent <> invalid
        selectedItem = rowContent.getChild(itemIndex)
        if selectedItem <> invalid
            ' Notify parent of selection
            m.top.itemSelected = itemIndex
        end if
    end if
end sub
