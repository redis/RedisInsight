import React, {
  Ref,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useAppDispatch, useAppSelector } from 'uiSrc/slices/hooks'

import {
  bufferToSerializedFormat,
  bufferToString,
  formattingBuffer,
  isEqualBuffers,
  isFormatEditable,
  isFullStringLoaded,
  isNonUnicodeFormatter,
  isTruncatedString,
  stringToBuffer,
  stringToSerializedBufferFormat,
} from 'uiSrc/utils'
import {
  fetchDownloadStringValue,
  resetStringValue,
  setIsStringCompressed,
  stringDataSelector,
  stringSelector,
  updateStringValueAction,
} from 'uiSrc/slices/browser/string'
import InlineItemEditor from 'uiSrc/components/inline-item-editor/InlineItemEditor'
import { getAddStringFormConfig } from 'uiSrc/pages/browser/components/add-key/constants/fields-config'
import {
  selectedKeyDataSelector,
  selectedKeySelector,
} from 'uiSrc/slices/browser/keys'
import {
  KeyTypes,
  KeyValueFormat,
  ModulesKeyTypes,
  STRING_MAX_LENGTH,
  getTextInvalidValue,
  getTextUnprintableCharacters,
} from 'uiSrc/constants'
import { calculateTextareaLines } from 'uiSrc/utils/calculateTextareaLines'
import { decompressingBuffer } from 'uiSrc/utils/decompressors'
import { connectedInstanceSelector } from 'uiSrc/slices/instances/instances'
import { RedisResponseBuffer } from 'uiSrc/slices/interfaces'
import { downloadFile } from 'uiSrc/utils/dom/downloadFile'
import { sendEventTelemetry, TelemetryEvent } from 'uiSrc/telemetry'
import { IFetchKeyArgs } from 'uiSrc/constants/prop-types/keys'

import { FlexItem, Row } from 'uiSrc/components/base/layout/flex'
import { DownloadIcon } from 'uiSrc/components/base/icons'
import { SecondaryButton } from 'uiSrc/components/base/forms/buttons'
import { Text } from 'uiSrc/components/base/text'
import { TextArea } from 'uiSrc/components/base/inputs'
import { RiTooltip } from 'uiSrc/components'
import { ProgressBarLoader } from 'uiSrc/components/base/display'
import {
  BrowserConfirmationCommandId,
  useProductionWriteConfirmation,
} from 'uiSrc/components/production-write-confirmation'
import {
  NonUnicodeEditConfirmation,
  useNonUnicodeEditGuard,
} from 'uiSrc/pages/browser/modules/key-details/shared/non-unicode-edit-confirmation'
import { useTranslation } from 'uiSrc/i18n'
import styles from './styles.module.scss'

const MIN_ROWS = 8
const APPROXIMATE_WIDTH_OF_SIGN = 8.6
const APPROXIMATE_ROW_HEIGHT = 17
const TEXTAREA_PADDING = 80
const MAX_LENGTH = STRING_MAX_LENGTH + 1

export interface Props {
  isEditItem: boolean
  setIsEdit: (isEdit: boolean) => void
  onRefresh: (
    key: RedisResponseBuffer,
    type: KeyTypes | ModulesKeyTypes,
    args: IFetchKeyArgs,
  ) => void
}

const StringDetailsValue = (props: Props) => {
  const { isEditItem, setIsEdit, onRefresh } = props
  const { t } = useTranslation()
  const config = getAddStringFormConfig(t)

  const { compressor = null } = useAppSelector(connectedInstanceSelector)
  const { loading } = useAppSelector(stringSelector)
  const { id: instanceId } = useAppSelector(connectedInstanceSelector)
  const { value: initialValue } = useAppSelector(stringDataSelector)
  const {
    name: key,
    type: keyType,
    length,
  } = useAppSelector(selectedKeyDataSelector) ?? { name: '' }
  const { viewFormat: viewFormatProp } = useAppSelector(selectedKeySelector)
  const isTruncatedValue = isTruncatedString(initialValue)

  const [rows, setRows] = useState<number>(MIN_ROWS)
  const [value, setValue] = useState<JSX.Element | string>('')
  const [areaValue, setAreaValue] = useState<string>('')
  const [viewFormat, setViewFormat] = useState(viewFormatProp)
  const [isValid, setIsValid] = useState(true)
  const [isDisabled, setIsDisabled] = useState(false)
  const [isEditable, setIsEditable] = useState(true)
  const [noEditableText, setNoEditableText] = useState<string>(
    t('browser.keyDetails.compressedValueDisabled'),
  )

  const textAreaRef: Ref<HTMLTextAreaElement> = useRef(null)
  const containerRef: Ref<HTMLDivElement> = useRef(null)

  const dispatch = useAppDispatch()
  const { requestConfirmation } = useProductionWriteConfirmation()
  const editGuard = useNonUnicodeEditGuard()

  useEffect(
    () => () => {
      dispatch(resetStringValue())
    },
    [],
  )

  useEffect(() => {
    if (!initialValue) return

    const { value: decompressedValue, isCompressed } = decompressingBuffer(
      initialValue,
      compressor,
    )

    const initialValueString = bufferToString(decompressedValue, viewFormat)
    const fullStringLoaded = isFullStringLoaded(
      initialValue?.data?.length,
      length,
    )

    const { value: formattedValue, isValid } = formattingBuffer(
      decompressedValue,
      fullStringLoaded ? viewFormatProp : KeyValueFormat.Unicode,
      { expanded: true },
    )
    setAreaValue(initialValueString)

    setValue(!fullStringLoaded ? `${formattedValue}...` : formattedValue)
    setIsValid(isValid)
    setIsDisabled(
      !isNonUnicodeFormatter(viewFormatProp, isValid) &&
        !isEqualBuffers(initialValue, stringToBuffer(initialValueString)),
    )
    setIsEditable(
      !isCompressed &&
        !isTruncatedValue &&
        isFormatEditable(viewFormatProp) &&
        fullStringLoaded,
    )
    setNoEditableText(
      isCompressed
        ? t('browser.keyDetails.compressedValueDisabled')
        : isTruncatedValue
          ? t('browser.keyDetails.truncatedActionDisabled')
          : t('browser.keyDetails.failedConvertFormatter', {
              format: viewFormatProp,
            }),
    )

    dispatch(setIsStringCompressed(isCompressed))

    if (viewFormat !== viewFormatProp) {
      setViewFormat(viewFormatProp)
    }
  }, [initialValue, viewFormatProp, compressor, length, t])

  useEffect(() => {
    // Approximate calculation of textarea rows by areaValue
    if (!isEditItem || !textAreaRef.current || value === null) {
      return
    }
    const calculatedRows = calculateTextareaLines(
      areaValue,
      textAreaRef.current.clientWidth,
      APPROXIMATE_WIDTH_OF_SIGN,
    )

    // Calculate max rows based on container height
    const containerHeight = containerRef.current?.clientHeight || 0
    const availableHeight = containerHeight - TEXTAREA_PADDING
    const maxRows = Math.floor(availableHeight / APPROXIMATE_ROW_HEIGHT)

    // Clamp rows between MIN_ROWS and maxRows
    const newRows = Math.max(MIN_ROWS, Math.min(calculatedRows, maxRows))
    setRows(newRows)
  }, [areaValue, isEditItem])

  useMemo(() => {
    if (isEditItem && initialValue) {
      ;(document.activeElement as HTMLElement)?.blur()
      setAreaValue(bufferToSerializedFormat(viewFormat, initialValue, 4))
    }
  }, [isEditItem])

  const onApplyChanges = () => {
    requestConfirmation({
      title: t('browser.keyDetails.editable.confirmTitle'),
      actionDescription: t('browser.keyDetails.editable.confirmMessage'),
      confirmButtonText: t('browser.keyDetails.editable.confirmButton'),
      commandId: BrowserConfirmationCommandId.EditValue,
      disableConfirmationInput: true,
      onConfirm: () => {
        const data = stringToSerializedBufferFormat(viewFormat, areaValue)
        const onSuccess = () => {
          setIsEdit(false)
          setValue(
            formattingBuffer(data, viewFormat, { expanded: true })?.value,
          )
        }
        dispatch(updateStringValueAction(key, data, onSuccess))
      },
    })
  }

  const onDeclineChanges = useCallback(() => {
    if (!initialValue) return

    setAreaValue(bufferToSerializedFormat(viewFormat, initialValue, 4))
    setIsEdit(false)
  }, [initialValue])

  const isLoading = loading || value === null

  const handleLoadAll = (
    key: RedisResponseBuffer,
    type: KeyTypes | ModulesKeyTypes,
  ) => {
    const endString = length - 1
    onRefresh(key, type, { end: endString })
    sendEventTelemetry({
      event: TelemetryEvent.STRING_LOAD_ALL_CLICKED,
      eventData: {
        databaseId: instanceId,
        length,
      },
    })
  }

  const handleDownloadString = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    dispatch(fetchDownloadStringValue(key, downloadFile))
    sendEventTelemetry({
      event: TelemetryEvent.STRING_DOWNLOAD_VALUE_CLICKED,
      eventData: {
        databaseId: instanceId,
        length,
      },
    })
  }

  const renderValue = (value: string) => {
    const textEl = (
      <Text
        component="div"
        color="secondary"
        className={styles.stringValue}
        onClick={() =>
          isEditable && editGuard.requestEdit(() => setIsEdit(true))
        }
        style={{ whiteSpace: 'break-spaces' }}
        data-testid="string-value"
      >
        {areaValue !== ''
          ? value
          : !isLoading && (
              <span style={{ fontStyle: 'italic' }}>
                {t('browser.string.empty')}
              </span>
            )}
      </Text>
    )

    return (
      <NonUnicodeEditConfirmation
        isOpen={editGuard.isOpen}
        format={editGuard.format}
        anchorClassName={styles.popoverAnchor}
        onCancel={editGuard.cancel}
        onChangeToUnicode={editGuard.changeToUnicode}
        onEditAnyway={editGuard.editAnyway}
        button={
          <RiTooltip
            title={!isValid ? noEditableText : undefined}
            anchorClassName={styles.tooltipAnchor}
            className={styles.tooltip}
            position="left"
            data-testid="string-value-tooltip"
          >
            {textEl}
          </RiTooltip>
        }
      />
    )
  }

  return (
    <>
      <div
        className={styles.container}
        ref={containerRef}
        data-testid="string-details"
      >
        {isLoading && (
          <ProgressBarLoader
            color="primary"
            data-testid="progress-key-string"
          />
        )}
        {!isEditItem && renderValue(value as string)}
        {isEditItem && (
          <InlineItemEditor
            controlsPosition="bottom"
            placeholder={t('browser.keyDetails.editable.valuePlaceholder')}
            fieldName="value"
            expandable
            isLoading={false}
            isDisabled={isDisabled}
            disabledTooltipText={getTextUnprintableCharacters(t)}
            onDecline={onDeclineChanges}
            onApply={onApplyChanges}
            declineOnUnmount={false}
            approveText={getTextInvalidValue(t)}
            approveByValidation={() =>
              formattingBuffer(
                stringToSerializedBufferFormat(viewFormat, areaValue),
                viewFormat,
              )?.isValid
            }
          >
            <TextArea
              name="value"
              id="value"
              rows={rows}
              placeholder={config.value.placeholder}
              value={areaValue}
              onChange={setAreaValue}
              disabled={loading}
              ref={textAreaRef}
              height="100%"
              data-testid="string-value"
            />
          </InlineItemEditor>
        )}
      </div>

      {length > MAX_LENGTH && (
        <div className="key-details-footer" key="key-details-footer">
          <Row justify="between" align="center">
            <FlexItem>
              {!isFullStringLoaded(initialValue?.data?.length, length) && (
                <SecondaryButton
                  className={styles.stringFooterBtn}
                  size="small"
                  data-testid="load-all-value-btn"
                  onClick={() => handleLoadAll(key, keyType)}
                >
                  {t('browser.string.loadAll')}
                </SecondaryButton>
              )}
            </FlexItem>
            {!isTruncatedValue && (
              <FlexItem>
                <SecondaryButton
                  className={styles.stringFooterBtn}
                  size="small"
                  icon={DownloadIcon}
                  iconSide="right"
                  data-testid="download-all-value-btn"
                  onClick={handleDownloadString}
                  disabled={isTruncatedValue}
                >
                  {t('browser.string.download')}
                </SecondaryButton>
              </FlexItem>
            )}
          </Row>
        </div>
      )}
    </>
  )
}

export { StringDetailsValue }
