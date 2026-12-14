import React from 'react'
import cx from 'classnames'
import { isArray } from 'lodash'
import { Group as ListGroup } from 'uiSrc/components/base/layout/list'
import {
  EnablementAreaComponent,
  IEnablementAreaItem,
} from 'uiSrc/slices/interfaces'

import { ApiEndpoints, EAManifestFirstKey } from 'uiSrc/constants'

import Group from '../Group'
import InternalLink from '../InternalLink'
import PlainText from '../PlainText'

import styles from './styles.module.scss'

const padding = 16

export interface Props {
  tutorials: IEnablementAreaItem[]
}

const PATHS = {
  guides: {
    sourcePath: ApiEndpoints.GUIDES_PATH,
    manifestPath: EAManifestFirstKey.GUIDES,
  },
  tutorials: {
    sourcePath: ApiEndpoints.TUTORIALS_PATH,
    manifestPath: EAManifestFirstKey.TUTORIALS,
  },
}

const Navigation = ({ tutorials }: Props) => {
  const renderSwitch = (
    item: IEnablementAreaItem,
    {
      sourcePath,
      manifestPath = '',
    }: { sourcePath: string; manifestPath?: string },
    level: number,
  ) => {
    const {
      label,
      type,
      children,
      id,
      args,
      _path: uriPath,
      _key: key,
      summary,
    } = item

    const paddingsStyle = {
      paddingLeft: `${padding + level * 0}px`, // Note: Using the accordion component, we don't need to manually increase padding for nested items anymore
      paddingRight: `${padding}px`,
    }
    const currentSourcePath =
      sourcePath + (uriPath ? `${uriPath}` : (args?.path ?? ''))
    const currentManifestPath = `${manifestPath}/${key}`

    switch (type) {
      case EnablementAreaComponent.Group:
        return (
          <Group id={id} label={label} isShowFolder={level !== 0} {...args}>
            {renderTreeView(
              children ? getManifestItems(children) : [],
              {
                sourcePath: currentSourcePath,
                manifestPath: currentManifestPath,
              },
              level + 1,
            )}
          </Group>
        )
      case EnablementAreaComponent.InternalLink:
        return (
          <InternalLink
            manifestPath={currentManifestPath}
            sourcePath={currentSourcePath}
            style={paddingsStyle}
            testId={id || label}
            label={label}
            summary={summary}
            path={args?.path}
          >
            {args?.content || label}
          </InternalLink>
        )
      default:
        return <PlainText style={paddingsStyle}>{label}</PlainText>
    }
  }

  const renderTreeView = (
    elements: IEnablementAreaItem[],
    paths: { sourcePath: string; manifestPath?: string },
    level: number = 0,
  ) =>
    elements?.map((item) => (
      <div className="fluid" key={`${item.id}_${item._key}`}>
        {renderSwitch(item, paths, level)}
      </div>
    ))

  return (
    <ListGroup
      style={{ padding: 5 }}
      gap="m"
      maxWidth="false"
      data-testid="enablementArea-treeView"
      flush
      className={cx(styles.innerContainer)}
    >
      {tutorials &&
        renderTreeView(getManifestItems(tutorials), PATHS.tutorials)}
    </ListGroup>
  )
}

export default Navigation

const getManifestItems = (manifest: IEnablementAreaItem[]) =>
  isArray(manifest)
    ? manifest.map((item, index) => ({ ...item, _key: `${index}` }))
    : []
