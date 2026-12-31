import styled from 'styled-components'
import { Modal } from 'uiSrc/components/base/display/modal'
import { Text } from 'uiSrc/components/base/text'

export const ModalContent = styled(Modal.Content.Compose)`
  width: 540px;
`

export const Fingerprint = styled(Text)`
  font-family: 'Source Code Pro', 'Inconsolata', monospace;
  word-break: break-all;
  user-select: text;
`
