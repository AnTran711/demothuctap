export function createPlacePopupContent(placeName, subText = '') {
  const container = document.createElement('div')

  const title = document.createElement('strong')
  title.textContent = placeName
  container.appendChild(title)

  if (subText) {
    container.appendChild(document.createElement('br'))
    const subtitle = document.createElement('small')
    subtitle.textContent = subText
    container.appendChild(subtitle)
  }

  return container
}
