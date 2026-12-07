import React, { useState } from 'react'
import cx from 'classnames'

import { RiAccordion } from 'uiSrc/components/base/display/accordion/RiAccordion'
import { Col, Row } from 'uiSrc/components/base/layout/flex'
import { Text } from 'uiSrc/components/base/text'
import { RiIcon } from 'uiSrc/components/base/icons/RiIcon'

import './styles.scss'

export interface Props {
  id: string
  label: string
  children: React.ReactNode
  withBorder?: boolean
  initialIsOpen?: boolean
  forceState?: 'open' | 'closed'
  onToggle?: (isOpen: boolean) => void
  isShowFolder?: boolean
}

const Group = (props: Props) => {
  const {
    label,
    children,
    id,
    forceState,
    withBorder = false,
    initialIsOpen = false,
    onToggle,
    isShowFolder,
  } = props

  const [isGroupOpen, setIsGroupOpen] = useState<boolean>(initialIsOpen)

  const handleOpen = (isOpen: boolean) => {
    if (forceState === 'open') return

    setIsGroupOpen(isOpen)
    onToggle?.(isOpen)
  }

  return (
    <RiAccordion
      id={id}
      data-testid={`accordion-${id}`}
      defaultOpen={initialIsOpen}
      open={forceState === 'open' || isGroupOpen}
      label={
        <Row align="end" justify="start" gap="s">
          {isShowFolder && (
            <RiIcon type={isGroupOpen ? 'FolderOpenIcon' : 'FolderIcon'} />
          )}

          <Text className="group-header" size="m">
            {label}
          </Text>
        </Row>
      }
      onOpenChange={handleOpen}
      className={cx({ withBorder })}
    >
      <Col gap="l">{children}</Col>
    </RiAccordion>
  )
}

export default Group
