const config = require('./node_modules/@remotion/renderer/dist/port-config.js')
config.getHostToBind = () => '127.0.0.1'
config.getHostsToTry = () => ['127.0.0.1']
require('./node_modules/@remotion/cli/remotion-cli.js')
