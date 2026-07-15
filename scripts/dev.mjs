import { spawn } from 'node:child_process'

let shuttingDown = false
let firstExitCode = null

function startProcess(command, args, label) {
  const child = spawn(command, args, {
    stdio: 'inherit',
    shell: true,
  })

  child.on('exit', (code, signal) => {
    if (!shuttingDown) {
      shuttingDown = true
      shutdown(signal || 'SIGTERM')
    }

    if (signal) {
      console.log(`[${label}] stopped with signal ${signal}`)
    } else {
      console.log(`[${label}] exited with code ${code ?? 0}`)
    }

    if (firstExitCode === null) {
      firstExitCode = code ?? (signal ? 1 : 0)
    }

    process.exitCode = firstExitCode
  })

  return child
}

let server
let client

function shutdown(signal) {
  if (!server.killed) server.kill(signal)
  if (!client.killed) client.kill(signal)
}

server = startProcess('node', ['server/server.js'], 'server')
client = startProcess('vite', [], 'client')

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))