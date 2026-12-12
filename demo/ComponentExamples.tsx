import React, { type ComponentType } from 'react'
import { lazy } from './lazy'
import { exampleGroupFor, type ExampleGroup } from './exampleGroups'
import { DeferredContent } from './DeferredContent'
import { useLocale } from './i18n'
import { text } from './i18n/pages/ComponentExamples'
type ExampleProps = { id: string; toggleTheme: () => void }
const views: Record<ExampleGroup, ComponentType<ExampleProps>> = {
  richContent: lazy(
    () => import('./RichContentExamples'),
    'RichContentExample',
  ),
  chart: lazy(() => import('./ChartExample'), 'ChartExample'),
  scatterChart: lazy(
    () => import('./ScatterChartExample'),
    'ScatterChartExample',
  ),
  themeSwitch: lazy(() => import('./ThemeSwitchExample'), 'ThemeSwitchExample'),
  datePicker: lazy(() => import('./DatePickerExample'), 'DatePickerExample'),
  tree: lazy(() => import('./TreeExample'), 'TreeExample'),
  logStream: lazy(() => import('./LogStreamExample'), 'LogStreamExample'),
  dataGrid: lazy(() => import('./DataGridExample'), 'DataGridExample'),
  splitPane: lazy(() => import('./SplitPaneExample'), 'SplitPaneExample'),
  commandDialog: lazy(
    () => import('./CommandDialogExample'),
    'CommandDialogExample',
  ),
  commandSearch: lazy(
    () => import('./CommandSearchExample'),
    'CommandSearchExample',
  ),
  asyncJob: lazy(() => import('./AsyncJobExample'), 'AsyncJobExample'),
  errorRecovery: lazy(
    () => import('./ErrorRecoveryExample'),
    'ErrorRecoveryExample',
  ),
  documentation: lazy(
    () => import('./DocumentationExample'),
    'DocumentationExample',
  ),
  dataTable: lazy(() => import('./DataTableExample'), 'DataTableExample'),
  appShell: lazy(() => import('./AppShellExample'), 'AppShellExample'),
  formWorkflow: lazy(
    () => import('./FormWorkflowExample'),
    'FormWorkflowExample',
  ),
  resourceList: lazy(
    () => import('./ResourceListExample'),
    'ResourceListExample',
  ),
  dashboard: lazy(() => import('./DashboardExample'), 'DashboardExample'),
  filterBar: lazy(() => import('./FilterBarExample'), 'FilterBarExample'),
  monitoring: lazy(() => import('./MonitoringExamples'), 'MonitoringExample'),
  pageHeader: lazy(() => import('./PageHeaderExample'), 'PageHeaderExample'),
  basic: lazy(() => import('./BasicExamples'), 'BasicExample'),
  forms: lazy(() => import('./FormExamples'), 'FormExample'),
  navigation: lazy(() => import('./NavigationExamples'), 'NavigationExample'),
  feedback: lazy(() => import('./FeedbackExamples'), 'FeedbackExample'),
  data: lazy(() => import('./DataExamples'), 'DataExample'),
  content: lazy(() => import('./ContentExamples'), 'ContentExample'),
  advancedForms: lazy(
    () => import('./AdvancedFormExamples'),
    'AdvancedFormExample',
  ),
  inputExtensions: lazy(
    () => import('./InputExtensionExamples'),
    'InputExtensionExample',
  ),
  commands: lazy(() => import('./CommandExamples'), 'CommandExample'),
  contextOverlays: lazy(
    () => import('./ContextOverlayExamples'),
    'ContextOverlayExample',
  ),
  fileUpload: lazy(() => import('./FileUploadExample'), 'FileUploadExample'),
  toast: lazy(() => import('./ToastExample'), 'ToastExample'),
  timeRange: lazy(() => import('./TimeRangeExample'), 'TimeRangeExample'),
  otp: lazy(() => import('./OTPFieldExample'), 'OTPFieldExample'),
  navigationMenu: lazy(
    () => import('./NavigationMenuExample'),
    'NavigationMenuExample',
  ),
  bottomNavigation: lazy(
    () => import('./BottomNavigationExample'),
    'BottomNavigationExample',
  ),
}
export function ComponentExample(props: ExampleProps) {
  const group = exampleGroupFor(props.id)
  const t = text[useLocale().locale]
  if (!group) return <p role='alert'>{t.noExampleRegistered}</p>
  const View = views[group]
  return (
    <DeferredContent key={props.id} scope='preview'>
      <View {...props} />
    </DeferredContent>
  )
}
