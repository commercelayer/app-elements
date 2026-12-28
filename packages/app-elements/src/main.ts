import "#styles/global.css"

// Dictionaries
export {
  /** @deprecated Use `getCustomerStatusName` for the status label. */
  getCustomerDisplayStatus,
  getCustomerStatusName,
} from "#dictionaries/customers"
export {
  getOrderDisplayStatus,
  getOrderFulfillmentStatusName,
  getOrderPaymentStatusName,
  getOrderStatusName,
  getOrderTransactionName,
} from "#dictionaries/orders"
export { getPromotionDisplayStatus } from "#dictionaries/promotions"
export {
  getReturnDisplayStatus,
  getReturnStatusName,
} from "#dictionaries/returns"
export {
  getShipmentDisplayStatus,
  getShipmentStatusName,
} from "#dictionaries/shipments"
export {
  getStockTransferDisplayStatus,
  getStockTransferStatusName,
} from "#dictionaries/stockTransfers"
// Helpers
export { goBack, navigateTo } from "#helpers/appsNavigation"
export { isAttachmentValidNote, referenceOrigins } from "#helpers/attachments"
export {
  type CurrencyCode,
  currencies,
  currencyInputSelectOptions,
} from "#helpers/currencies"
export {
  formatDate,
  formatDateRange,
  formatDateWithPredicate,
  getIsoDateAtDayEdge,
  getIsoDateAtDaysBefore,
  isDateValid,
  makeDateYearsRange,
  removeMillisecondsFromIsoDate,
  sortAndGroupByDate,
  timeSeparator,
} from "#helpers/date"
export { downloadJsonAsFile } from "#helpers/downloadJsonAsFile"
export { type ApiError, parseApiError } from "#helpers/errors"
export { maskGiftCardCode } from "#helpers/giftCards"
export { isMock, isMockedId } from "#helpers/mocks"
export { computeFullname, formatDisplayName } from "#helpers/name"
export { type FormatNumberOptions, formatNumber } from "#helpers/numbers"
export {
  formatResourceName,
  getResourceEndpoint,
  type TriggerAttribute,
} from "#helpers/resources"
export { isAllStockTransfersCancelled } from "#helpers/shipments"
export {
  getAvatarSrcFromRate,
  getParcelTrackingDetail,
  getParcelTrackingDetails,
  getShipmentPurchaseStatus,
  getShipmentRate,
  getShipmentRates,
  hasBeenPurchased,
  hasSingleTracking,
  type Rate,
  type ShipmentPurchaseStatus,
  type TrackingDetail,
} from "#helpers/tracking"
export { orderTransactionIsAnAsyncCapture } from "#helpers/transactions"
export {
  getUnitOfWeightName,
  getUnitsOfWeightForSelect,
  type UnitOfWeight,
} from "#helpers/unitsOfWeight"
export { useAppLinking } from "#helpers/useAppLinking"
// Hooks
export { useClickAway } from "#hooks/useClickAway"
export { useConfirmDialog } from "#hooks/useConfirmDialog"
export { useDelayShow } from "#hooks/useDelayShow"
export { useIsChanged } from "#hooks/useIsChanged"
export { useOnBlurFromContainer } from "#hooks/useOnBlurFromContainer"
export { useOverlay } from "#hooks/useOverlay"
export { useViewJsonOverlay } from "#hooks/useViewJsonOverlay"
// Providers
export {
  CoreSdkProvider,
  useCoreApi,
  useCoreSdkProvider,
} from "#providers/CoreSdkProvider"
export { type ClAppKey, type ClAppProps, createApp } from "#providers/createApp"
export { ErrorBoundary } from "#providers/ErrorBoundary"
export { GTMProvider, useTagManager } from "#providers/GTMProvider"
export { I18NProvider } from "#providers/I18NProvider"
export {
  type I18NLanguage,
  type I18NLocale,
  type I18NTranslations,
  i18nLocales,
  type MergeTranslations,
  Trans,
  type Translation,
  t,
  useTranslation,
} from "#providers/i18n"
export {
  type AppToDashboardMessage,
  DASHBOARD_CHANNEL,
  DASHBOARD_PROTOCOL_VERSION,
  type DashboardToAppMessage,
  encodeExtras,
  MetaTags,
  type ParsedScopes,
  TokenProvider,
  type TokenProviderAllowedApp,
  type TokenProviderAllowedAppKind,
  type TokenProviderAllowedAppSlug,
  type TokenProviderClAppSlug,
  type TokenProviderExtras,
  type TokenProviderPermissionItem,
  type TokenProviderRoleActions,
  type TokenProviderRolePermissions,
  type TokenProviderTokenApplicationKind,
  useTokenProvider,
} from "#providers/TokenProvider"
// Atoms
export { A, type AProps } from "#ui/atoms/A"
export { Alert, type AlertProps } from "#ui/atoms/Alert"
export { Avatar, type AvatarProps } from "#ui/atoms/Avatar"
export { AvatarLetter, type AvatarLetterProps } from "#ui/atoms/AvatarLetter"
export { Badge, type BadgeProps } from "#ui/atoms/Badge"
export { Button, type ButtonProps } from "#ui/atoms/Button"
export { ButtonFilter, type ButtonFilterProps } from "#ui/atoms/ButtonFilter"
export {
  ButtonImageSelect,
  type ButtonImageSelectProps,
} from "#ui/atoms/ButtonImageSelect"
export { Card, type CardProps } from "#ui/atoms/Card"
export { CodeBlock, type CodeBlockProps } from "#ui/atoms/CodeBlock"
export { Container, type ContainerProps } from "#ui/atoms/Container"
export {
  CopyToClipboard,
  type CopyToClipboardProps,
} from "#ui/atoms/CopyToClipboard"
export {
  DescriptionList,
  type DescriptionListItem,
  type DescriptionListProps,
} from "#ui/atoms/DescriptionList"
export { EmptyState, type EmptyStateProps } from "#ui/atoms/EmptyState"
export { Grid, type GridProps } from "#ui/atoms/Grid"
export { Hint, type HintProps } from "#ui/atoms/Hint"
export { Hr, type HrProps } from "#ui/atoms/Hr"
export { Icon, type IconProps } from "#ui/atoms/Icon"
export {
  PageHeading,
  type PageHeadingProps,
  type PageHeadingToolbarProps,
} from "#ui/atoms/PageHeading"
export { Pagination, type PaginationProps } from "#ui/atoms/Pagination"
export { Progress, type ProgressProps } from "#ui/atoms/Progress"
export {
  RadialProgress,
  type RadialProgressProps,
} from "#ui/atoms/RadialProgress"
export { RemoveButton, type RemoveButtonProps } from "#ui/atoms/RemoveButton"
export { ScrollToTop } from "#ui/atoms/ScrollToTop"
export { Section, type SectionProps } from "#ui/atoms/Section"
export {
  Skeleton,
  SkeletonItem,
  type SkeletonItemProps,
  type SkeletonProps,
} from "#ui/atoms/Skeleton"
export {
  SkeletonTemplate,
  type SkeletonTemplateProps,
  withSkeletonTemplate,
} from "#ui/atoms/SkeletonTemplate"
export { Spacer, type SpacerProps } from "#ui/atoms/Spacer"
export { Spinner, type SpinnerProps } from "#ui/atoms/Spinner"
export {
  Stack,
  StackCell,
  type StackCellProps,
  type StackProps,
  type StackSize,
} from "#ui/atoms/Stack"
/** @deprecated Use `ResourceStatusBadge` or `Badge` instead. */
export { StatusDot, type StatusDotProps } from "#ui/atoms/StatusDot"
export { StatusIcon, type StatusIconProps } from "#ui/atoms/StatusIcon"
export { Steps, type StepsProps } from "#ui/atoms/Steps"
export {
  Table,
  type TableProps,
  Td,
  type TdProps,
  Th,
  type ThProps,
  Tr,
  type TrProps,
} from "#ui/atoms/Table"
export { Tab, type TabProps, Tabs, type TabsProps } from "#ui/atoms/Tabs"
export { Tag, type TagProps } from "#ui/atoms/Tag"
export { Text, type TextProps } from "#ui/atoms/Text"
export {
  Tooltip,
  type TooltipProps,
  type TooltipRefProps,
} from "#ui/atoms/Tooltip"
export {
  VisibilityTrigger,
  type VisibilityTriggerProps,
} from "#ui/atoms/VisibilityTrigger"
// Composite
export {
  Accordion,
  type AccordionItemProps,
  type AccordionProps,
} from "#ui/composite/Accordion"
export {
  ActionButtons,
  type ActionButtonsProps,
} from "#ui/composite/ActionButtons"
export { Address, type AddressProps } from "#ui/composite/Address"
export { CardDialog, type CardDialogProps } from "#ui/composite/CardDialog"
export {
  Dropdown,
  DropdownDivider,
  type DropdownDividerProps,
  DropdownItem,
  type DropdownItemProps,
  DropdownLabel,
  type DropdownLabelProps,
  type DropdownProps,
  DropdownSearch,
  type DropdownSearchProps,
} from "#ui/composite/Dropdown"
export {
  HomePageLayout,
  type HomePageLayoutProps,
} from "#ui/composite/HomePageLayout"
export { List, type ListProps } from "#ui/composite/List"
export { ListDetails, type ListDetailsProps } from "#ui/composite/ListDetails"
export {
  ListDetailsItem,
  type ListDetailsItemProps,
} from "#ui/composite/ListDetailsItem"
export { ListItem, type ListItemProps } from "#ui/composite/ListItem"
export { Modal, type ModalProps } from "#ui/composite/Modal"
export {
  ModalFooterButtons,
  type ModalFooterButtonsProps,
} from "#ui/composite/ModalFooterButtons"
export { PageError, type PageErrorProps } from "#ui/composite/PageError"
export { PageLayout, type PageLayoutProps } from "#ui/composite/PageLayout"
export {
  PageLoading,
  type PageLoadingProps,
} from "#ui/composite/PageLoading"
/** @deprecated Use `PageLoading` instead. */
export { PageSkeleton } from "#ui/composite/PageSkeleton"
export { Report, type ReportProps } from "#ui/composite/Report"
export {
  createRoute,
  createTypedRoute,
  GenericPageNotFound,
  type GetParams,
  LoadingPage,
  type PageProps,
  type Route,
  Routes,
} from "#ui/composite/Routes"
export { SearchBar, type SearchBarProps } from "#ui/composite/SearchBar"
export { TableData, type TableDataProps } from "#ui/composite/TableData"
export {
  Timeline,
  type TimelineEvent,
  type TimelineProps,
} from "#ui/composite/Timeline"
export { ToastContainer, toast } from "#ui/composite/Toast"
export {
  Toolbar,
  type ToolbarItem,
  type ToolbarProps,
} from "#ui/composite/Toolbar"
// Forms
export {
  CodeEditor,
  type CodeEditorProps,
  HookedCodeEditor,
  type HookedCodeEditorProps,
} from "#ui/forms/CodeEditor"
export { HookedForm } from "#ui/forms/Form"
export {
  HookedInput,
  type HookedInputProps,
  Input,
  type InputProps,
} from "#ui/forms/Input"
export {
  HookedInputCheckbox,
  type HookedInputCheckboxProps,
  InputCheckbox,
  type InputCheckboxProps,
} from "#ui/forms/InputCheckbox"
export {
  HookedInputCheckboxGroup,
  type HookedInputCheckboxGroupProps,
  InputCheckboxGroup,
  type InputCheckboxGroupProps,
} from "#ui/forms/InputCheckboxGroup"
export {
  formatCentsToCurrency,
  HookedInputCurrency,
  type HookedInputCurrencyProps,
  InputCurrency,
  type InputCurrencyProps,
} from "#ui/forms/InputCurrency"
export {
  InputCurrencyRange,
  type InputCurrencyRangeProps,
} from "#ui/forms/InputCurrencyRange"
export {
  HookedInputDate,
  type HookedInputDateProps,
  InputDate,
  type InputDateProps,
} from "#ui/forms/InputDate"
export {
  HookedInputDateRange,
  type HookedInputDateRangeProps,
  InputDateRange,
  type InputDateRangeProps,
} from "#ui/forms/InputDateRange"
export { InputFeedback, type InputFeedbackProps } from "#ui/forms/InputFeedback"
export { InputFile, type InputFileProps } from "#ui/forms/InputFile"
export { InputJson, type InputJsonProps } from "#ui/forms/InputJson"
export {
  HookedInputRadioGroup,
  type HookedInputRadioGroupProps,
  InputRadioGroup,
  type InputRadioGroupProps,
} from "#ui/forms/InputRadioGroup"
export {
  HookedInputResourceGroup,
  type HookedInputResourceGroupProps,
  InputResourceGroup,
  type InputResourceGroupProps,
  useInputResourceGroupOverlay,
} from "#ui/forms/InputResourceGroup"
export {
  flatSelectValues,
  type GroupedSelectValues,
  getDefaultValueFromFlatten,
  HookedInputSelect,
  type HookedInputSelectProps,
  InputSelect,
  type InputSelectProps,
  type InputSelectValue,
  isGroupedSelectValues,
  isMultiValueSelected,
  isSingleValueSelected,
  type PossibleSelectValue,
} from "#ui/forms/InputSelect"
export {
  HookedInputSimpleSelect,
  type HookedInputSimpleSelectProps,
  InputSimpleSelect,
  type InputSimpleSelectProps,
} from "#ui/forms/InputSimpleSelect"
export {
  HookedInputSpinner,
  type HookedInputSpinnerProps,
  InputSpinner,
  type InputSpinnerProps,
} from "#ui/forms/InputSpinner"
export {
  HookedInputSwitch,
  type HookedInputSwitchProps,
  InputSwitch,
  type InputSwitchProps,
} from "#ui/forms/InputSwitch"
export {
  HookedInputTextArea,
  type HookedInputTextAreaProps,
  InputTextArea,
  type InputTextAreaProps,
} from "#ui/forms/InputTextArea"
export {
  HookedInputToggleButton,
  type HookedInputToggleButtonProps,
  InputToggleButton,
  type InputToggleButtonProps,
} from "#ui/forms/InputToggleButton"
export { Label, type LabelProps } from "#ui/forms/Label"
export { Legend, type LegendProps } from "#ui/forms/Legend"
export {
  HookedMarketWithCurrencySelector,
  type HookedMarketWithCurrencySelectorProps,
} from "#ui/forms/MarketWithCurrencySelector"
export {
  HookedValidationApiError,
  HookedValidationError,
  setApiFormErrors,
  useValidationFeedback,
} from "#ui/forms/ReactHookForm"
export { RuleEngine, type RuleEngineProps } from "#ui/forms/RuleEngine"
// Resources
export {
  getResourceAddressFormFieldsSchema,
  ResourceAddress,
  ResourceAddressFormFields,
  type ResourceAddressFormFieldsProps,
  type ResourceAddressProps,
  useResourceAddressForm,
  useResourceAddressModal,
} from "#ui/resources/ResourceAddress"
export {
  ResourceAttachments,
  type ResourceAttachmentsProps,
} from "#ui/resources/ResourceAttachments"
export {
  ResourceDetails,
  type ResourceDetailsProps,
  ResourceReferenceFormFields,
  type ResourceReferenceModalProps,
  resourceReferenceFormFieldsSchema,
  useResourceReferenceForm,
  useResourceReferenceModal,
} from "#ui/resources/ResourceDetails"
export {
  ResourceDetailsContent,
  type ResourceDetailsContentProps,
  type ResourceDetailsTab,
  ResourceDetailsTimeline,
  ResourceDetailsTimelineItem,
  type ResourceDetailsTimelineItemProps,
  type ResourceDetailsTimelineProps,
  type ResourceRelationshipsConfig,
  type UseResourceDetailsModalProps,
  type UseResourceDetailsModalReturn,
  useResourceDetailsModal,
} from "#ui/resources/ResourceDetailsModal"
export {
  ResourceLineItems,
  type ResourceLineItemsProps,
} from "#ui/resources/ResourceLineItems"
export {
  ResourceListItem,
  type ResourceListItemProps,
} from "#ui/resources/ResourceListItem"
export {
  type KeyedMetadata,
  ResourceMetadata,
  ResourceMetadataAddRowButton,
  ResourceMetadataFormFields,
  type ResourceMetadataModalProps,
  type ResourceMetadataProps,
  resourceMetadataFormFieldsSchema,
  useResourceMetadataForm,
  useResourceMetadataModal,
} from "#ui/resources/ResourceMetadata"
export {
  ResourceOrderTimeline,
  type ResourceOrderTimelineProps,
} from "#ui/resources/ResourceOrderTimeline"
export {
  getPaymentInstrumentDetails,
  /** @deprecated `ResourcePaymentMethod` shows the logo. */
  getPaymentMethodLogoSrc,
  ResourcePaymentMethod,
  type ResourcePaymentMethodProps,
} from "#ui/resources/ResourcePaymentMethod"
export {
  ResourceShipmentParcels,
  type ResourceShipmentParcelsProps,
} from "#ui/resources/ResourceShipmentParcels"
export {
  ResourceStatusBadge,
  type ResourceStatusBadgeProps,
} from "#ui/resources/ResourceStatusBadge"
export {
  isTaggableResource,
  ResourceTags,
  type ResourceTagsModalProps,
  type ResourceTagsProps,
  type TaggableResource,
  useIsTaggableResource,
  useResourceTagsForm,
  useResourceTagsModal,
} from "#ui/resources/ResourceTags"
export {
  getTrackableParcels,
  ShipmentTrackingModal,
  type ShipmentTrackingModalProps,
} from "#ui/resources/ShipmentTrackingModal"
export {
  type FiltersInstructions,
  type FormFullValues,
  type MetricsFilters,
  type TableSettingsConfig,
  type TableSortOption,
  type TableSortValue,
  type UiFilterName,
  type UiFilterValue,
  useResourceFilters,
} from "#ui/resources/useResourceFilters"
export {
  type ResourceListItemTemplateProps,
  type ResourceListProps,
  refreshResourceLists,
  removeFromResourceLists,
  type UseResourceListConfig,
  type UseResourceListReturn,
  useResourceList,
} from "#ui/resources/useResourceList"
export {
  type ResourceTableColumn,
  type ResourceTableProps,
  type ResourceTableSort,
  type ResourceTableSortKey,
  type UseResourceTableConfig,
  type UseResourceTableReturn,
  useResourceTable,
} from "#ui/resources/useResourceTable"
export { useTrackingDetails } from "#ui/resources/useTrackingDetails"
