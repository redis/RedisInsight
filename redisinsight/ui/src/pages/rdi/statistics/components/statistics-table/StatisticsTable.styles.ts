import styled from 'styled-components'
import { Section } from 'uiSrc/components/base/display/section'
import { Table } from 'uiSrc/components/base/layout/table'

export const SectionBody = styled(Section.Body)`
  padding: 1px 0 0 0;
`

// `styled(Table.Compose)` widens the row generic to `object`; the cast keeps it generic.
export const StatisticsTable = styled(Table.Compose)`
  box-shadow: none;
` as unknown as typeof Table.Compose
