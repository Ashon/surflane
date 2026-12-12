'use client'
import * as React from 'react'
import { Button as BaseButton } from '@base-ui/react/button'
import { useRender } from '@base-ui/react/use-render'
import { useComponentSize, type ComponentSize } from './sizing.js'
import { skin, cx } from './parts.js'
/** Visual priority. Without a variant a button is `primary`. */
export type ButtonVariant =
  'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'
/** small, default and large set the size scheme; icon, icon-small and icon-large are
 * square icon buttons on the same scale. */
export type ButtonSize = ComponentSize | IconButtonSize
/** The square sizes, whose button shows only an icon. */
export type IconButtonSize = 'icon' | 'icon-small' | 'icon-large'
/** An icon says nothing to assistive technology, so a button of an icon size takes
 * its name as aria-label or aria-labelledby; the type requires one of them. */
export type IconButtonName =
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-labelledby': string; 'aria-label'?: string }
/** size, and the name an icon size requires: a size that may be an icon size,
 * such as a ButtonSize variable, requires it too. */
export type ButtonSizeProps =
  { size?: ComponentSize } | ({ size: ButtonSize } & IconButtonName)
/** Button's props before the name rule: for parts that name the button
 * themselves, such as CopyButton and AppShell's toggles. */
export type ButtonBaseProps = Omit<
  React.ComponentProps<typeof BaseButton>,
  'ref'
> & {
  variant?: ButtonVariant
  size?: ButtonSize
  ref?: React.Ref<HTMLButtonElement>
}
export type ButtonProps = Omit<ButtonBaseProps, 'size'> & ButtonSizeProps
/** The size scheme a button size implies: icon sizes follow the scale, and icon keeps
 * the surrounding scheme. */
function schemeOf(size?: ButtonSize) {
  return size === 'icon-small'
    ? 'small'
    : size === 'icon-large'
      ? 'large'
      : size === 'icon'
        ? undefined
        : size
}
/** Button without the name rule, for parts that name it themselves. */
export const ButtonBase = function Button({
  className,
  variant = 'primary',
  size,
  ref,
  ...props
}: ButtonBaseProps) {
  const scheme = useComponentSize(schemeOf(size))
  return (
    <BaseButton
      ref={ref}
      {...props}
      className={skin('surf-button', className)}
      data-variant={variant}
      data-size={size}
      data-ui-size={scheme}
    />
  )
}

/** A button. A button of an icon size shows only its icon, so it requires
 * aria-label or aria-labelledby. */
export const Button = ButtonBase as (props: ButtonProps) => React.ReactElement

export type LinkButtonProps = Omit<
  useRender.ComponentProps<'a'>,
  'ref' | 'size'
> & {
  variant?: ButtonVariant
} & ButtonSizeProps
/** A link that looks like a Button. It navigates, so it stays a link for assistive
 * technology; pass a router's link element as `render` to keep client navigation. */
export const LinkButton = function LinkButton({
  render,
  className,
  variant = 'primary',
  size,
  ref,
  ...props
}: LinkButtonProps & { ref?: React.Ref<HTMLAnchorElement> }) {
  const scheme = useComponentSize(schemeOf(size))
  return useRender({
    defaultTagName: 'a',
    render,
    ref,
    props: {
      ...props,
      className: cx('surf-button', className),
      'data-variant': variant,
      'data-size': size,
      'data-ui-size': scheme,
    },
  })
}
