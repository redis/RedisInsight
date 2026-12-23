import React, { ComponentProps } from 'react'
import { Loader as RedisLoader } from '@redis-ui/components'
import type { LoaderSize } from '@redis-ui/components'

type RedisLoaderProps = ComponentProps<typeof RedisLoader>

export type LoaderProps = Omit<RedisLoaderProps, 'size'> & {
  size?: LoaderSize | Lowercase<LoaderSize>
}

const Loader = ({ size, ...rest }: LoaderProps) => (
  <RedisLoader size={size?.toUpperCase() as LoaderSize | undefined} {...rest} />
)

export default Loader
