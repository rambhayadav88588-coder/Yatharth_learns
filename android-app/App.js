import React, { useEffect, useState } from "react";
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, StatusBar, StyleSheet } from "react-native";
import * as Speech from "expo-speech";
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";

const API_URL = process.env.EXPO_PUBLIC_API_URL || "https://yatharthlearns.vercel.app/api/chat";
const starter = [{ role: "assistant", content: "नमस्ते! मैं Yatharth AI हूँ। हिंदी या English में बोलकर या लिखकर सवाल पूछिए।" }];

export default function App() {
  const [messages, setMessages] = useState(starter);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [listening, setListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [spokenText, setSpokenText] = useState("");

  useSpeechRecognitionEvent("start", () => { setListening(true); setError(""); });
  useSpeechRecognitionEvent("end", () => setListening(false));
  useSpeechRecognitionEvent("result", event => {
    const transcript = event.results?.[0]?.transcript || "";
    if (transcript) setInput(transcript);
  });
  useSpeechRecognitionEvent("error", event => {
    setListening(false);
    if (event.error !== "aborted") setError(event.message || "आवाज़ समझ नहीं आई। फिर कोशिश करें।");
  });
  useEffect(() => () => { Speech.stop(); ExpoSpeechRecognitionModule.stop(); }, []);

  function stopSpeaking() { Speech.stop(); setSpokenText(""); }
  function speak(text) {
    if (!voiceEnabled || !text) return;
    Speech.stop(); setSpokenText(text);
    const isHindi = /[\u0900-\u097F]/.test(text);
    Speech.speak(text, { language: isHindi ? "hi-IN" : "en-IN", rate: 0.92, pitch: 1,
      onDone: () => setSpokenText(""), onStopped: () => setSpokenText(""), onError: () => setSpokenText("") });
  }
  async function startListening() {
    if (busy) return;
    setError("");
    try {
      const permission = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!permission.granted) { setError("Voice input के लिए microphone permission दें।"); return; }
      stopSpeaking();
      ExpoSpeechRecognitionModule.start({ lang: "hi-IN", interimResults: true, continuous: false, maxAlternatives: 1 });
    } catch { setError("Voice recognition शुरू नहीं हो पाया। Microphone permission जाँचें।"); }
  }
  async function send(text = input) {
    const prompt = text.trim();
    if (!prompt || busy) return;
    if (listening) ExpoSpeechRecognitionModule.stop();
    stopSpeaking();
    const next = [...messages, { role: "user", content: prompt }];
    setMessages(next); setInput(""); setBusy(true); setError("");
    try {
      const response = await fetch(API_URL, { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-12).map(({ role, content }) => ({ role, content })) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "अभी जवाब नहीं मिल पाया।");
      const reply = data.reply || "मुझे कोई जवाब नहीं मिला।";
      setMessages(current => [...current, { role: "assistant", content: reply }]);
      speak(reply);
    } catch (e) { setError(e.message || "कनेक्शन नहीं हो पाया। इंटरनेट और AI सर्वर जाँचें।"); }
    finally { setBusy(false); }
  }

  return <SafeAreaView style={styles.safe}>
    <StatusBar barStyle="light-content" backgroundColor="#081226"/>
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.header}>
        <View style={styles.brandMark}><Text style={styles.brandGlyph}>✦</Text></View>
        <View style={{flex:1}}><Text style={styles.brand}>YATHARTH <Text style={styles.brandAccent}>AI</Text></Text><Text style={styles.subBrand}>YOUR SMART LEARNING COMPANION</Text></View>
        <View style={styles.online}><View style={styles.dot}/><Text style={styles.onlineText}>READY</Text></View>
      </View>
      <View style={styles.hero}><Text style={styles.eyebrow}>✧ INTELLIGENCE, REIMAGINED</Text><Text style={styles.heroTitle}>आपका AI साथी<Text style={styles.accent}>.</Text></Text><Text style={styles.heroCopy}>हिंदी या English में बोलिए, पूछिए और सीखिए।</Text></View>
      <ScrollView style={styles.chat} contentContainerStyle={styles.chatContent} keyboardShouldPersistTaps="handled">
        {messages.length === 1 && <View style={styles.suggestions}>{["AI Agent क्या होता है?","Class 10 Science समझाओ","एक नया app idea दो"].map(item => <TouchableOpacity key={item} style={styles.suggestion} onPress={() => send(item)}><Text style={styles.suggestionText}>{item} ›</Text></TouchableOpacity>)}</View>}
        {messages.map((m,i) => <View key={i} style={[styles.message,m.role === "user" ? styles.userMessage : styles.aiMessage]}>
          <Text style={styles.messageLabel}>{m.role === "user" ? "YOU" : "YATHARTH AI"}</Text><Text style={styles.messageText}>{m.content}</Text>
          {m.role === "assistant" && <TouchableOpacity style={styles.inlineSpeak} onPress={() => spokenText === m.content ? stopSpeaking() : speak(m.content)}><Text style={styles.inlineSpeakText}>{spokenText === m.content ? "■ Stop audio" : "▶ Listen"}</Text></TouchableOpacity>}
        </View>)}
        {busy && <View style={[styles.message,styles.aiMessage,styles.loading]}><ActivityIndicator color="#73d7ff"/><Text style={styles.loadingText}>Yatharth AI सोच रहा है…</Text></View>}
        {!!error && <View style={styles.error}><Text style={styles.errorText}>{error}</Text></View>}
      </ScrollView>
      <View style={styles.voiceRow}>
        <TouchableOpacity style={[styles.micButton,listening && styles.micActive]} onPress={listening ? () => ExpoSpeechRecognitionModule.stop() : startListening} disabled={busy}>
          <Text style={styles.micIcon}>{listening ? "■" : "🎙"}</Text><Text style={styles.micText}>{listening ? "सुन रहा हूँ… रोकें" : "बोलकर पूछें"}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.voiceToggle,!voiceEnabled && styles.voiceOff]} onPress={() => {setVoiceEnabled(v => !v); if (voiceEnabled) stopSpeaking();}}>
          <Text style={styles.voiceToggleText}>{voiceEnabled ? "🔊 आवाज़ चालू" : "🔇 आवाज़ बंद"}</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.composerWrap}>
        <TextInput value={input} onChangeText={setInput} placeholder="सवाल लिखें या mic दबाएँ…" placeholderTextColor="#71809f" style={styles.input} multiline maxLength={2000} editable={!busy}/>
        <TouchableOpacity style={[styles.send,(!input.trim() || busy) && styles.sendDisabled]} onPress={() => send()} disabled={!input.trim() || busy}><Text style={styles.sendText}>↑</Text></TouchableOpacity>
      </View>
      <Text style={styles.disclaimer}>Voice सुविधा के लिए microphone permission आवश्यक है।</Text>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
 safe:{flex:1,backgroundColor:"#081226"},container:{flex:1,paddingHorizontal:18},
 header:{height:68,flexDirection:"row",alignItems:"center",gap:11,borderBottomWidth:1,borderBottomColor:"#1c2b49"},
 brandMark:{width:39,height:39,borderRadius:13,backgroundColor:"#152b4b",borderWidth:1,borderColor:"#3a9dcc",alignItems:"center",justifyContent:"center"},brandGlyph:{color:"#76dcff",fontSize:23},
 brand:{color:"#f2f7ff",fontSize:16,fontWeight:"900",letterSpacing:1.3},brandAccent:{color:"#75d8ff"},subBrand:{color:"#7486a8",fontSize:8,letterSpacing:1.4,marginTop:3},
 online:{flexDirection:"row",alignItems:"center",gap:5,padding:7,borderRadius:20,backgroundColor:"#102b2d"},dot:{width:6,height:6,borderRadius:3,backgroundColor:"#4fe0ad"},onlineText:{color:"#75e6c2",fontSize:8,fontWeight:"800"},
 hero:{paddingTop:24,paddingBottom:16},eyebrow:{color:"#77cfff",fontSize:9,fontWeight:"800",letterSpacing:2},heroTitle:{color:"#f4f7ff",fontSize:30,fontWeight:"900",marginTop:9},accent:{color:"#71d7ff"},heroCopy:{color:"#91a1c0",fontSize:13,marginTop:5},
 chat:{flex:1},chatContent:{paddingTop:8,paddingBottom:18,gap:12},suggestions:{gap:8,marginBottom:5},suggestion:{borderWidth:1,borderColor:"#254566",backgroundColor:"#0e203a",borderRadius:12,padding:13},suggestionText:{color:"#bcecff",fontSize:12,fontWeight:"600"},
 message:{maxWidth:"92%",padding:14,borderRadius:16},aiMessage:{alignSelf:"flex-start",backgroundColor:"#10213b",borderWidth:1,borderColor:"#213d5c",borderTopLeftRadius:5},userMessage:{alignSelf:"flex-end",backgroundColor:"#17466a",borderWidth:1,borderColor:"#27729a",borderTopRightRadius:5},
 messageLabel:{fontSize:8,fontWeight:"900",letterSpacing:1.5,color:"#77cfff",marginBottom:7},messageText:{fontSize:14,lineHeight:22,color:"#edf5ff"},inlineSpeak:{marginTop:10,alignSelf:"flex-start"},inlineSpeakText:{fontSize:11,color:"#79d9ff",fontWeight:"700"},
 loading:{flexDirection:"row",alignItems:"center",gap:9},loadingText:{color:"#a8c8df",fontSize:12},error:{padding:12,borderRadius:12,backgroundColor:"#38202c",borderWidth:1,borderColor:"#754052"},errorText:{color:"#ffc4d0",fontSize:12},
 voiceRow:{flexDirection:"row",gap:9,marginBottom:10},micButton:{flex:1,minHeight:48,flexDirection:"row",alignItems:"center",justifyContent:"center",gap:9,borderRadius:14,backgroundColor:"#103b52",borderWidth:1,borderColor:"#3188a8"},micActive:{backgroundColor:"#5a263a",borderColor:"#b34c70"},micIcon:{fontSize:16,color:"#fff"},micText:{fontSize:12,fontWeight:"800",color:"#d9f5ff"},
 voiceToggle:{paddingHorizontal:13,minHeight:48,justifyContent:"center",borderRadius:14,backgroundColor:"#142b46",borderWidth:1,borderColor:"#294c70"},voiceOff:{opacity:.65},voiceToggleText:{fontSize:11,fontWeight:"700",color:"#c9e7ff"},
 composerWrap:{minHeight:58,flexDirection:"row",alignItems:"center",gap:9,padding:7,borderRadius:17,borderWidth:1,borderColor:"#2b4b6c",backgroundColor:"#0d1c34"},input:{flex:1,maxHeight:100,minHeight:40,paddingHorizontal:10,paddingVertical:9,color:"#f2f7ff",fontSize:14},
 send:{width:43,height:43,borderRadius:13,backgroundColor:"#39a9d7",alignItems:"center",justifyContent:"center"},sendDisabled:{opacity:.4},sendText:{fontSize:25,color:"#06152a",fontWeight:"900",marginTop:-3},disclaimer:{textAlign:"center",color:"#657694",fontSize:9,paddingTop:9,paddingBottom:5}
});
