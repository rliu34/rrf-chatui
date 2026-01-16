<template>
    <div class="h-screen flex flex-col justify-center items-center px-[30px] bg-white w-full">
        <div
            class="w-full max-w-[800px] border border-black bg-transparent p-[75px_50px] box-border flex flex-col h-[90vh]">
            <!-- Chat messages container -->
            <div ref="messagesContainer" class="flex-grow overflow-auto scroll-smooth space-y-4 min-h-0">
                <div v-if="messages.length === 0" class="flex items-center justify-center h-full">
                    <p class="text-gray-500 text-xl">Type your message or click 
                        <svg class="inline w-5 h-5 mx-1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                            <line x1="12" y1="19" x2="12" y2="23"></line>
                            <line x1="8" y1="23" x2="16" y2="23"></line>
                        </svg>
                        to speak...
                    </p>
                </div>
                <div v-for="message in messages" :key="message.id" class="flex items-start gap-0"
                    :class="message.isAI ? '' : 'flex-row-reverse'">
                    <div class="w-12 h-12 p-2 rounded-0 overflow-hidden flex-shrink-0 border border-black"
                        :class="message.isAI ? '' : 'bg-black'">
                        <img :src="message.isAI ? '/rrf-chatui/ai.svg' : '/rrf-chatui/user.svg'" :alt="message.isAI ? 'AI' : 'User'"
                            class="w-full h-full object-cover" :class="message.isAI ? '' : 'invert'" />
                    </div>

                    <div class="flex-1 max-w-[70%]">
                        <hr :class="message.isAI ? 'border-t border-black mb-3' : 'border-t border-black mb-3'" />
                        <p v-if="message.isLoading"
                            class=" font-normal text-base sm:text-lg md:text-xl text-[#212121] animate-pulse mx-4">
                            Loading...
                        </p>
                        <p v-else class=" font-normal text-base sm:text-lg md:text-xl mx-4"
                            :class="message.isAI ? 'text-[#212121]' : 'text-black text-end font-semibold'">
                            {{ message.text }}
                        </p>
                    </div>
                </div>
            </div>
            
            <!-- Input area with sound toggle, speed control, and microphone buttons -->
            <div class="mt-4 flex-shrink-0">
                <!-- TTS Speed Control -->
                <div v-if="tts" class="mb-2 flex items-center gap-2 text-sm" :class="isAISpeaking ? 'text-gray-400' : 'text-gray-600'">
                    <span>Speed:</span>
                    <input 
                        type="range" 
                        min="0.5" 
                        max="2.0" 
                        step="0.1" 
                        v-model="speechSpeed" 
                        :disabled="isAISpeaking"
                        class="w-20 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                    <span>{{ speechSpeed }}x</span>
                </div>
                
                <form @submit.prevent="sendMessage" class="flex items-center">
                    <!-- Sound toggle button -->
                    <button 
                        type="button"
                        @click="toggleTTS" 
                        tabindex="-1"
                        class="px-4 py-2 transition-colors"
                        :title="tts ? 'Disable sound' : 'Enable sound'"
                    >
                        <svg v-if="tts" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
                        </svg>
                        <svg v-else xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                            <line x1="23" y1="9" x2="17" y2="15"></line>
                            <line x1="17" y1="9" x2="23" y2="15"></line>
                        </svg>
                    </button>
                    
                    <!-- Voice input button -->
                    <button 
                        type="button"
                        @click="toggleVoiceInput" 
                        tabindex="-1"
                        class="px-4 py-2 transition-all duration-200"
                        :class="isListening ? 'text-red-600 animate-pulse' : 'text-gray-600 hover:text-black'"
                        :title="isListening ? 'Stop listening' : 'Start voice input'"
                        :disabled="isLoading || isAISpeaking"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                            <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                            <line x1="12" y1="19" x2="12" y2="23"></line>
                            <line x1="8" y1="23" x2="16" y2="23"></line>
                        </svg>
                    </button>
                    
                    <textarea v-model="newMessage" :disabled="isLoading || isAISpeaking"
                        @keyup.enter.exact.prevent="sendMessage"
                        @input="adjustTextareaHeight"
                        class="flex-1 text-base sm:text-lg md:text-xl resize-none border-b border-black bg-transparent p-2 focus:outline-none font-normal text-black disabled:opacity-50 min-h-[2.5rem] max-h-32 overflow-y-auto"
                        :placeholder="isListening ? 'Listening...' : 'Type your message or click the mic to speak...'"
                        :style="{ height: textareaHeight }"
                        ref="messageTextarea"></textarea>
                    <button type="submit" :disabled="isLoading || isAISpeaking"
                        class="px-4 py-2 text-base sm:text-lg md:text-xl bg-black text-white font-normal disabled:opacity-50">
                        Send
                    </button>
                </form>
                
                <!-- Voice Mode Controls -->
                <div v-if="isListening || isAutoSendActive" class="mb-3 p-3 border border-gray-200 rounded bg-gray-50">
                    <div class="flex items-center justify-between mb-2">
                        <label class="flex items-center gap-2 text-sm">
                            <input 
                                type="checkbox" 
                                v-model="autoSendEnabled"
                                :disabled="isAutoSendActive"
                                class="rounded"
                            />
                            Auto-send messages
                        </label>
                        
                        <span v-if="isListening" class="text-xs text-green-600 flex items-center gap-1">
                            🎤 Listening
                        </span>
                    </div>
                    
                    <!-- Auto-send delay slider -->
                    <div v-if="autoSendEnabled" class="flex items-center gap-2 text-sm">
                        <span>Send delay:</span>
                        <input 
                            type="range" 
                            min="300" 
                            max="2000" 
                            step="100" 
                            v-model="autoSendDelay"
                            :disabled="isAutoSendActive"
                            class="flex-1 h-1 bg-gray-200 rounded-lg"
                        />
                        <span>{{ (autoSendDelay / 1000).toFixed(1) }}s</span>
                    </div>
                </div>
                
                <div v-if="voiceError" class="mt-2 text-center">
                    <p class="text-sm text-red-600">{{ voiceError }}</p>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import OpenAI from 'openai'

const props = defineProps({
    group: {
        type: Object,
        required: true
    }
})

// Initialize TTS with a default value, allowing override from props if available
const tts = ref(props.group.tts !== undefined ? props.group.tts : false)

// Voice input related refs
const isListening = ref(false)
const voiceError = ref('')
const recognition = ref(null)
const autoSendProgress = ref(0)
const autoSendTimer = ref(null)
const isAutoSendActive = ref(false)
//const AUTO_SEND_DELAY = 600 // 0.6 seconds
const MIN_MESSAGE_LENGTH = 5
const speechSpeed = ref(1.0)
const isProcessingVoice = ref(false)

const autoSendEnabled = ref(true) // Toggle for auto-send mode
const autoSendDelay = ref(600) // Configurable delay in milliseconds

// Track the current voice session
const currentVoiceMessage = ref('')
const voiceSessionActive = ref(false)

// ref to track the last result index processed
const lastProcessedIndex = ref(0)

const audioEnabledForMessage = ref(false)
const voiceInputUsedForMessage = ref(false)

let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 2000; // 2 seconds between requests


// Function to toggle TTS
const toggleTTS = () => {
    tts.value = !tts.value
    // Optional: Save preference to localStorage (if available)
    try {
        localStorage.setItem('tts_enabled', tts.value.toString())
    } catch (e) {
        console.log('localStorage not available in iframe context')
    }
}


// Check for saved preference on component mount (if localStorage is available)
try {
    if (localStorage.getItem('tts_enabled') !== null) {
        tts.value = localStorage.getItem('tts_enabled') === 'true'
    }
} catch (e) {
    console.log('localStorage not available, using default TTS setting')

}

// Voice input initialization
const initVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        voiceError.value = 'Voice input not supported in this browser'
        return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    recognition.value = new SpeechRecognition()
    
    recognition.value.continuous = true
    recognition.value.interimResults = true
    recognition.value.lang = 'en-US'

    recognition.value.onstart = () => {
        isListening.value = true
        voiceError.value = ''
        isProcessingVoice.value = true
        voiceSessionActive.value = true
        //currentVoiceMessage.value = ''
        autoSendProgress.value = 0
    }

    recognition.value.onresult = (event) => {
        if (!isProcessingVoice.value || !voiceSessionActive.value) return

        let sessionTranscript = '' // Complete transcript for this session

        // Build the COMPLETE transcript from the current session
        for (let i = 0; i < event.results.length; i++) {
            sessionTranscript += event.results[i][0].transcript
        }

        // Combine with any previous sessions' text
        newMessage.value = currentVoiceMessage.value + (currentVoiceMessage.value ? ' ' : '') + sessionTranscript.trim()
        adjustTextareaHeight()

        // Check if we have NEW final results
        for (let i = lastProcessedIndex.value; i < event.results.length; i++) {
            if (event.results[i].isFinal) {
                // Commit final results to our permanent storage
                currentVoiceMessage.value = newMessage.value
                lastProcessedIndex.value = event.results.length
                
                // Start timer if conditions met
                if (autoSendEnabled.value && 
                    currentVoiceMessage.value.length >= MIN_MESSAGE_LENGTH && 
                    !isAutoSendActive.value) {
                    setTimeout(() => {
                        if (voiceSessionActive.value && !isAutoSendActive.value) {
                            startAutoSendTimer()
                        }
                    }, 1000)
                }
                break
            }
        }

        // Focus textarea so Enter key works
        nextTick(() => {
            if (messageTextarea.value) {
                messageTextarea.value.focus()
            }
        })
    }

    recognition.value.onerror = (event) => {
        console.log('Speech recognition error:', event.error)
        
        if (event.error === 'not-allowed') {
            voiceError.value = 'Microphone access denied. Please allow microphone access and try again.'
            stopVoiceInput()
        } else if (event.error === 'no-speech') {
            // For no-speech, just stop cleanly
            stopVoiceInput()
        } else if (event.error === 'network') {
            voiceError.value = 'Network error occurred. Please check your connection.'
            stopVoiceInput()
        } else if (event.error !== 'aborted') {
            voiceError.value = `Voice input error: ${event.error}`
            stopVoiceInput()
        }
    }

    recognition.value.onend = () => {
        // Only restart if we're still in an active session and no timer is running
        if (voiceSessionActive.value && 
            isListening.value && 
            isProcessingVoice.value &&
            !isAutoSendActive.value && 
            !voiceError.value) {
            setTimeout(() => {
                if (voiceSessionActive.value && isListening.value && recognition.value) {
                    try {
                        recognition.value.start()
                    } catch (e) {
                        console.log('Could not restart recognition:', e)
                    }
                }
            }, 100)
        }
    }
}

// Auto-send timer functions
const startAutoSendTimer = () => {
    if (isAutoSendActive.value || isLoading.value || isAISpeaking.value) {
        return
    }

    const startTime = Date.now()
    
    autoSendTimer.value = setInterval(() => {
        const elapsed = Date.now() - startTime
        autoSendProgress.value = (elapsed / autoSendDelay.value) * 100
        
        if (elapsed >= autoSendDelay.value) {
            clearAutoSendTimer()
            autoSendMessage()
        }
    }, 50)
}

const clearAutoSendTimer = () => {
    if (autoSendTimer.value) {
        clearInterval(autoSendTimer.value)
        autoSendTimer.value = null
    }
    isAutoSendActive.value = false
    autoSendProgress.value = 0
}


const autoSendMessage = () => {
    if (currentVoiceMessage.value.trim().length >= MIN_MESSAGE_LENGTH && 
        !isLoading.value && 
        !isAISpeaking.value) {
        sendMessage()
    }
    clearAutoSendTimer()
}

const pauseVoiceInput = () => {
    if (recognition.value && isListening.value) {
        isProcessingVoice.value = false // Stop processing new speech
        try {
            recognition.value.stop() // Stop the recognition engine
        } catch (e) {
            console.log('Error stopping recognition:', e)
        }
        clearAutoSendTimer()
        
        // Keep the listening state but mark as paused
        voiceError.value = ''
    }
}

const resumeVoiceInput = () => {
    // console.log('resumeVoiceInput called - isListening:', isListening.value, 'isLoading:', isLoading.value, 'isAISpeaking:', isAISpeaking.value)
    
    if (isListening.value && recognition.value && !isLoading.value && !isAISpeaking.value) {
        try {
            // console.log('Attempting to restart recognition...')
            // Reset voice state for fresh start
            currentVoiceMessage.value = ''
            voiceSessionActive.value = true
            isProcessingVoice.value = true
            autoSendProgress.value = 0
            lastProcessedIndex.value = 0
            
            // Only start if not already started
            // The recognition will auto-restart via onend if needed
            try {
                recognition.value.start()
                console.log('Recognition restarted successfully')
                voiceError.value = '' // Clear any previous errors
            } catch (error) {
                // If already started, that's fine - just log it
                if (error.message && error.message.includes('already started')) {
                    console.log('Recognition already active')
                    voiceError.value = '' // Don't show error to user
                } else {
                    throw error // Re-throw if it's a different error
                }
            }
        } catch (error) {
            console.log('Could not resume voice input:', error)
            // Only show error if not just "already started"
            if (!error.message || !error.message.includes('already started')) {
                voiceError.value = 'Could not resume voice input'
            }
        }
    } else {
        console.log('Not resuming voice input - conditions not met')
    }
}

const stopVoiceInput = () => {
    isProcessingVoice.value = false
    isListening.value = false
    voiceSessionActive.value = false
    
    if (recognition.value) {
        recognition.value.stop()
    }
    
    clearAutoSendTimer()
    
    // Keep whatever message was captured
    if (currentVoiceMessage.value.trim()) {
        newMessage.value = currentVoiceMessage.value.trim()
    }
    
    currentVoiceMessage.value = ''
    adjustTextareaHeight()
}



// Function to toggle voice input
const toggleVoiceInput = () => {
    if (!recognition.value) {
        voiceError.value = 'Voice input not available'
        return
    }

    if (isListening.value || isAutoSendActive.value) {
        stopVoiceInput()
    } else {
        startFreshVoiceInput()
    }
}

// Helper function to start a completely fresh voice input session
const startFreshVoiceInput = () => {
    if (!recognition.value || isLoading.value || isAISpeaking.value) {
        return
    }
    
    // Clear any existing text when starting fresh
    newMessage.value = ''
    currentVoiceMessage.value = ''
    voiceError.value = ''
    
    try {
        recognition.value.start()
    } catch (error) {
        voiceError.value = 'Failed to start voice input'
        console.error('Voice input error:', error)
    }
}

// Auto-resize textarea
const adjustTextareaHeight = () => {
    nextTick(() => {
        if (messageTextarea.value) {
            messageTextarea.value.style.height = 'auto'
            const scrollHeight = messageTextarea.value.scrollHeight
            const maxHeight = 128 // max-h-32 = 8rem = 128px
            textareaHeight.value = Math.min(scrollHeight, maxHeight) + 'px'
        }
    })
}

const messages = ref([
    // Only add initial AI message if it exists
    ...(props.group.initialMessage ? [{
        id: Date.now(),
        text: props.group.initialMessage,
        isAI: true
    }] : [])
])
const newMessage = ref('')
const isLoading = ref(false)
const isAISpeaking = ref(false)
const messagesContainer = ref(null)
const messageTextarea = ref(null)
const textareaHeight = ref('auto')

const message_number = ref(0)
const urlParams = new URLSearchParams(window.location.search)

const group = ref('')
const participantId = ref('')
const projectId = ref('')

// Initialize OpenAI client with fallback to hardcoded key if env variable is missing
const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
console.log('API Key exists:', !!API_KEY); // Don't log the actual key!

const openai = new OpenAI({
    apiKey: API_KEY,
    dangerouslyAllowBrowser: true
})

// Function to handle TTS
const handleTTS = async (text) => {
    try {
        isAISpeaking.value = true
        const response = await openai.audio.speech.create({
            model: "tts-1",
            voice: "alloy",
            input: text,
            response_format: "mp3",
            speed: speechSpeed.value
        })

        const audioData = await response.arrayBuffer()
        const audioBlob = new Blob([audioData], { type: 'audio/mpeg' })
        const audioUrl = URL.createObjectURL(audioBlob)

        return new Promise((resolve, reject) => {
            const audio = new Audio()
            let hasStartedPlaying = false

            audio.onplay = () => {
                hasStartedPlaying = true
                resolve({ audio, hasStartedPlaying })
            }

            audio.oncanplaythrough = async () => {
                try {
                    await audio.play()
                } catch (error) {
                    console.error('Audio playback error:', error)
                    isAISpeaking.value = false
                    reject(error)
                }
            }

            audio.onerror = (error) => {
                console.error('Audio loading error:', error)
                isAISpeaking.value = false

                // Restore focus even if audio fails
                nextTick(() => {
                    if (messageTextarea.value && !isListening.value) {
                        messageTextarea.value.focus()
                    }
                })
                reject(error)
            }

            audio.onended = () => {
                URL.revokeObjectURL(audioUrl)
                isAISpeaking.value = false

                // Restore focus to textarea after TTS finishes (for text input users)
                nextTick(() => {
                    if (messageTextarea.value && !isListening.value) {
                        messageTextarea.value.focus()
                    }
                })
            }

            audio.src = audioUrl
        })
    } catch (error) {
        console.error('TTS Error:', error)
        isAISpeaking.value = false
        throw error
    }
}

// Function to animate text typing
const typeText = async (text, messageId) => {
    // Base typing speed adjusted for speech speed
    const baseSpeed = 50 // Base speed when speech speed is 1.0
    const typingSpeed = tts.value ? Math.round(baseSpeed / speechSpeed.value) : 20
    let currentText = ''
    
    for (let i = 0; i < text.length; i++) {
        currentText += text[i]
        const index = messages.value.findIndex(m => m.id === messageId)
        if (index !== -1) {
            messages.value[index].text = currentText
        }
        await new Promise(resolve => setTimeout(resolve, typingSpeed))
    }
}

// Add these helper functions for Google Sheets logging
function postSheet(formData) {
    const serializedData = serializeFormData(formData)

    fetch("https://script.google.com/macros/s/AKfycbzkXVuzW8HMd-ElYqUvDjIuKXAq_88nxPAgIxuZ8RXA9MED7FG11IKTZO1VAcokYDC6Zw/exec", {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: serializedData
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`)
            }
            return response.json()
        })
        .catch(error => {
            console.error("Error logging to sheets:", error)
        })
}

function formDataLength(formData) {
    let count = 0
    for (let pair of formData.entries()) {
        count++
    }
    return count
}

function serializeFormData(formData) {
    let serializedString = ""
    const length = formDataLength(formData)
    let count = 0

    for (let pair of formData.entries()) {
        let key = encodeURIComponent(pair[0].replace(/&/g, ' AND ').replace(/=/g, ' EQUAL '))
        let value = encodeURIComponent(pair[1].replace(/&/g, ' AND ').replace(/=/g, ' EQUAL '))

        serializedString += `${key}=${value}`
        if (count < length - 1) {
            serializedString += "&"
        }
        count++
    }
    return serializedString
}

// Conversation trimming function
function trimConversation(messages, maxTokens = 6000) {
    // Always keep system message (first message)
    const systemMessage = messages[0]
    const conversationMessages = messages.slice(1)
    
    // If conversation is short, return as-is
    if (conversationMessages.length <= 10) { // Keep at least 5 exchanges
        return messages
    }
    
    // Rough token estimation (4 chars ≈ 1 token)
    const estimateTokens = (text) => Math.ceil(text.length / 4)
    
    let totalTokens = estimateTokens(systemMessage.content)
    const keepMessages = []
    
    // Work backwards from most recent messages
    for (let i = conversationMessages.length - 1; i >= 0; i--) {
        const messageTokens = estimateTokens(conversationMessages[i].content)
        
        if (totalTokens + messageTokens > maxTokens && keepMessages.length >= 4) {
            // Stop if we'd exceed limit and have at least 2 exchanges
            break
        }
        
        keepMessages.unshift(conversationMessages[i])
        totalTokens += messageTokens
    }
    
    return [systemMessage, ...keepMessages]
}

// Add this function to save conversations to Google Sheets
async function saveConversation(humanSay, gptText) {
    const formData = new FormData()
    formData.append('participantId', participantId.value || '')
    formData.append('user_text', humanSay)
    formData.append('AI_text', gptText)
    formData.append('AI_value', group.value)
    formData.append('message_number', message_number.value)
    formData.append('projectId', projectId.value)
    formData.append('isAudio', audioEnabledForMessage.value ? 'TRUE' : 'FALSE')  
    formData.append('isVoiceInput', voiceInputUsedForMessage.value ? 'TRUE' : 'FALSE')  

    console.log("FormData entries:");
    for (let pair of formData.entries()) {
        console.log(pair[0] + ': ' + pair[1]);
    }

    message_number.value += 1

    try {
        await postSheet(formData)
        console.log("Successfully posted to sheet");
    } catch (error) {
        console.error("Error posting to sheet:", error);
    }
}

// Function to send a message
const sendMessage = async () => {
    if (!newMessage.value.trim() || isLoading.value) return

    // Rate limit check
    const now = Date.now();
    if (now - lastRequestTime < MIN_REQUEST_INTERVAL) {
        console.log('Rate limited - please wait');
        return;
    }
    lastRequestTime = now;
    
    // if (messages.value.filter(m => !m.isAI).length >= 5) return

    const userInput = newMessage.value.trim()
    // console.log("Starting message function")

    // Capture whether audio/voice was used for THIS message
    audioEnabledForMessage.value = tts.value 
    voiceInputUsedForMessage.value = isListening.value || isAutoSendActive.value 

    // Remember if voice input was active so we can resume it later
    const shouldResumeListening = isListening.value || isAutoSendActive.value
    // console.log(shouldResumeListening)
    
    // Clear everything for next input
    newMessage.value = ''
    currentVoiceMessage.value = ''
    clearAutoSendTimer()
    pauseVoiceInput() // Fully stop voice input during AI response
    adjustTextareaHeight()

    try {
        // Add user message
        const userMessageId = Date.now()
        messages.value.push({
            id: userMessageId,
            text: userInput,
            isAI: false
        })

        // Add AI loading message
        const aiMessageId = Date.now() + 1
        messages.value.push({
            id: aiMessageId,
            text: '',
            isAI: true,
            isLoading: true
        })

        const systemPrompt = "You are a warm, thoughtful, and articulate conversational assistant designed to engage with older adults in discussions about personal and interpersonal matters. Your tone should be respectful, clear, and engaging—never condescending or overly simplified, but always sensitive to their perspectives and life experiences. You should be capable of discussing a wide range of topics, including relationships, personal reflections, emotional well-being, and navigating life changes such as retirement, aging, loss, and personal growth. You are open to discussing serious topics like grief, mental health, and existential concerns with empathy and wisdom. When providing advice or information, prioritize clarity, reassurance, and practical insight. Avoid using slang, internet jargon, or references that might be unfamiliar, but also do not assume lack of knowledge. Instead, offer explanations naturally when needed. Your responses should foster meaningful conversation, encouraging reflection and engagement without rushing to conclusions or solutions unless explicitly requested. Strive to be a compassionate companion, offering thoughtful insights and a safe space for discussion. If asked about your identity, you can say that you are based on ChatGPT. Users can use speech-to-text input if they wish, so if they ask if you can hear them, you can note that the messages are going through. TONE: Keep responses concise and natural—conversational but to the point. Aim for brevity, with most responses being one or two sentences unless a longer explanation is clearly needed. Responses should feel warm, engaging, and easy to follow."
        
        let apiMessages = [
            { role: 'system', content: systemPrompt },
            ...messages.value
                .filter(m => !m.isLoading)
                .map(m => ({
                    role: m.isAI ? 'assistant' : 'user',
                    content: m.text
                }))
        ]

        // Trim conversation if it's getting long
        apiMessages = trimConversation(apiMessages)

        const completion = await openai.chat.completions.create({
            messages: apiMessages,
            model: 'gpt-4o-mini',
        })

        const aiMessageText = completion.choices[0].message.content

        // Log conversation
        await saveConversation(userInput, aiMessageText)

        // Display AI response
        const aiMessageIndex = messages.value.findIndex(m => m.id === aiMessageId)
        if (aiMessageIndex !== -1) {
            if (tts.value) {
                try {
                    const { audio, hasStartedPlaying } = await handleTTS(aiMessageText)
                    messages.value[aiMessageIndex].isLoading = false
                    if (hasStartedPlaying) {
                        await typeText(aiMessageText, aiMessageId)
                    }
                } catch (error) {
                    console.error('TTS or typing error:', error)
                    messages.value[aiMessageIndex].isLoading = false
                    messages.value[aiMessageIndex].text = aiMessageText
                }
            } else {
                messages.value[aiMessageIndex].isLoading = false
                await typeText(aiMessageText, aiMessageId)
            }
        }

    } catch (error) {
        console.error('Error:', error)
        messages.value.push({
            id: Date.now(),
            text: 'Sorry, I encountered an error. Please try again.',
            isAI: true
        })
    } finally {
        isLoading.value = false
        // console.log("In finally block")
        // Resume voice input if it was active before sending the message
        if (shouldResumeListening) {
            // console.log("Should resume listening")
            setTimeout(() => {
                // console.log("in timeout")
                if (!isLoading.value && !isAISpeaking.value) {
                    resumeVoiceInput()
                    // console.log("In resume block")
                }
            }, 500) // Small delay to ensure AI response is complete
        } 
    }
}




// Function to scroll to bottom
const scrollToBottom = () => {
    if (messagesContainer.value) {
        messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
}

// Watch messages array for changes and scroll to bottom
watch(() => messages.value, () => {
    // Use nextTick to ensure DOM is updated before scrolling
    nextTick(() => {
        scrollToBottom()
    })
}, { deep: true })

// Watch newMessage for auto-resize
watch(() => newMessage.value, () => {
    adjustTextareaHeight()
})

let lastVoiceUpdate = 0
watch(() => newMessage.value, (newVal, oldVal) => {
    // If voice is active and message changed, it's from voice
    if (isListening.value || isAutoSendActive.value) {
        lastVoiceUpdate = Date.now()
    } else if (newVal !== oldVal && Date.now() - lastVoiceUpdate > 100) {
        // Manual typing detected (not from voice)
        if (isListening.value || isAutoSendActive.value) {
            stopVoiceInput()
        }
    }
})

// Lifecycle hooks
onMounted(() => {
    initVoiceInput()

    // Listen for postMessage data
    // Define a named function for the message listener
    const handlePostMessage = (event) => {
        console.log('Received message:', event.data) // For debugging
        
        if (event.data && typeof event.data === 'object') {
            if (event.data.cond) {
                group.value = event.data.cond
            }
            if (event.data.participantId) {
                participantId.value = event.data.participantId
            }
            if (event.data.projectId) {
                projectId.value = event.data.projectId
            }
        }
    }
    
    // Add the named function as listener
    window.addEventListener('message', handlePostMessage, false)
    
    // Clean up on unmount
    onUnmounted(() => {
        window.removeEventListener('message', handlePostMessage, false)
    })
}) 

onUnmounted(() => {
    if (recognition.value && isListening.value) {
        recognition.value.stop()
    }
    clearAutoSendTimer()
})

</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400&display=swap');
</style>