import React from 'react'

import {
  Table,
  rowSelectionClickGuard,
} from 'uiSrc/components/base/layout/table'
import { IRdiListCell } from '../../RdiInstancesList.types'

const RdiInstancesListCellSelect: IRdiListCell = (props) => (
  <Table.RowSelectionButton {...props} {...rowSelectionClickGuard} />
)

export default RdiInstancesListCellSelect
