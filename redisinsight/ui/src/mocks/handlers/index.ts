import instances from './instances'
import content from './content'
import app from './app'
import analytics from './analytics'
import browser from './browser'
import recommendations from './recommendations'
import cloud from './oauth'
import rdi from './rdi'
import user from './user'
import workbench from './workbench'
import ai from './ai'

// @ts-ignore
export const handlers = [
  ...instances,
  ...content,
  ...app,
  ...analytics,
  ...browser,
  ...recommendations,
  ...cloud,
  ...rdi,
  ...user,
  ...workbench,
  ...ai,
]
