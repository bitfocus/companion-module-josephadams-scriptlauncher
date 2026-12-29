import { InstanceBase, runEntrypoint, type SomeCompanionConfigField } from '@companion-module/base'
import { GetConfigFields, type ModuleConfig } from './config.js'
import { UpgradeScripts } from './upgrades.js'
import { UpdateActions } from './actions.js'
import { UpdateFeedbacks } from './feedbacks.js'
import { UpdateVariableDefinitions } from './variables.js'
import { CloseConnection, InitConnection } from './api.js'

import type { Socket } from 'socket.io-client'

export class ScriptLauncherInstance extends InstanceBase<ModuleConfig> {
	config!: ModuleConfig // Setup in init()
	socket!: Socket
	connected: boolean = false
	systemInfo!: systemInfo
	systemInfoVariablesOn: boolean = false
	fonts: string[] = [] // Array to hold font names
	platform: string = '' // Variable to hold the platform name

	CHOICES_DISKS: { id: string; label: string }[] = [] // Choices for disks
	CHOICES_FONTS: { id: string; label: string }[] = [] // Choices for fonts
	CHOICES_NIC: { id: string; label: string }[] = [] // Choices for network interfaces

	constructor(internal: unknown) {
		super(internal)

		this.socket as Socket
		this.systemInfo as systemInfo

		this.systemInfo = {
			cpu: {
				manufacturer: '',
				brand: '',
				speed: 0,
				cores: 0,
			},
			cpuTemp: {
				main: null,
				max: null,
				cores: [],
				socket: [],
			},
			currentLoad: {
				avgLoad: 0,
				currentLoad: 0,
				currentLoadUser: 0,
				currentLoadSystem: 0,
				currentLoadIdle: 0,
			},
			disks: [],
			gpu: {
				controllers: [],
				displays: [],
			},
			memory: {
				total: 0,
				free: 0,
				used: 0,
				active: 0,
				available: 0,
			},
			networkInterfaces: [],
			networkStats: [],
		}

		//set default CHOICES_DISKS
		this.CHOICES_DISKS = [{ id: 'none', label: 'None Available' }]

		//set default CHOICES_FONTS
		this.CHOICES_FONTS = [{ id: 'none', label: 'None Available' }]

		//set default CHOICES_NIC
		this.CHOICES_NIC = [{ id: 'none', label: 'None Available' }]
	}

	async init(config: ModuleConfig): Promise<void> {
		this.config = config
		this.updateActions() // export actions
		this.updateFeedbacks() // export feedbacks
		this.updateVariableDefinitions() // export variable definitions

		await this.initConnection()
	}
	// When module gets deleted
	async destroy(): Promise<void> {
		this.log('debug', 'destroy')
		CloseConnection(this)
	}

	async configUpdated(config: ModuleConfig): Promise<void> {
		this.config = config

		await this.initConnection()
	}

	// Return config fields for web config
	getConfigFields(): SomeCompanionConfigField[] {
		return GetConfigFields()
	}

	updateActions(): void {
		UpdateActions(this)
	}

	updateFeedbacks(): void {
		UpdateFeedbacks(this)
	}

	updateVariableDefinitions(): void {
		UpdateVariableDefinitions(this)
	}

	async initConnection(): Promise<void> {
		await InitConnection(this)
	}
}

runEntrypoint(ScriptLauncherInstance, UpgradeScripts)
