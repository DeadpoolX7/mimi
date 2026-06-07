type LogLevel = 'info' | 'success' | 'error' | 'warn' | 'debug' | 'progress';

const symbols = {
  success: '✓',
  error: '✗',
  warn: '⚠',
  info: 'ℹ',
  progress: '⟳',
  debug: '◆',
};

export class Logger {
  private debugMode: boolean;

  constructor(debug = false) {
    this.debugMode = debug;
  }

  log(message: string, level: LogLevel = 'info'): void {
    const symbol = symbols[level];
    const timestamp = new Date().toISOString().split('T')[1].slice(0, 8);
    
    let output = `${symbol} ${message}`;
    if (this.debugMode && level === 'debug') {
      output = `[${timestamp}] ${output}`;
    }
    
    console.log(output);
  }

  info(message: string): void {
    this.log(message, 'info');
  }

  success(message: string): void {
    this.log(message, 'success');
  }

  error(message: string): void {
    this.log(message, 'error');
  }

  warn(message: string): void {
    this.log(message, 'warn');
  }

  progress(message: string): void {
    this.log(message, 'progress');
  }

  debug(message: string): void {
    if (this.debugMode) {
      this.log(message, 'debug');
    }
  }

  section(title: string): void {
    console.log(`\n## ${title}\n`);
  }
}

export const logger = new Logger(process.env.DEBUG === 'true');
