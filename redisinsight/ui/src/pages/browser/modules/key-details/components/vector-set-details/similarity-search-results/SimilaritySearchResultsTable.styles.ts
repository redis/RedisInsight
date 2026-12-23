import styled from 'styled-components'

import { Table } from 'uiSrc/components/base/layout/table'
import { FlexItem } from 'uiSrc/components/base/layout/flex'
import { Text } from 'uiSrc/components/base/text'

export const Container = styled(FlexItem)`
  display: flex;
  flex: 1;
  width: 100%;
  overflow: hidden;
  padding: ${({ theme }) => theme.core?.space.space200};
`

// `styled(Table)` widens the row generic to `object`; the cast keeps it generic.
export const StyledTable = styled(Table)`
  scrollbar-width: thin;
  max-height: 100%;
  box-shadow: 0px 0px 0px 1px
    ${({ theme }) => theme.semantic.color.border.neutral500};

  [data-role='table-scroller'] {
    scrollbar-width: thin;
  }
` as unknown as typeof Table

export const SimilarityCell = styled.span<{
  $isHigh?: boolean
  children: React.ReactNode
}>`
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $isHigh }) =>
    $isHigh
      ? theme.semantic.color.text.success600
      : theme.semantic.color.text.neutral800};
`

export const AttributeCell = styled.span<{
  children?: React.ReactNode
}>`
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

export const NilAttributeValue = styled(Text)`
  color: ${({ theme }) => theme.semantic.color.text.neutral500};
`
