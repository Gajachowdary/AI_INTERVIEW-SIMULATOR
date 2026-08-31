import { useEffect, useRef, useState } from 'react';
import * as faceapi from '@vladmandic/face-api';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000/api';

export default function useInterviewMonitor(webcamRef) {
  const [monitorStatus, setMonitorStatus] = useState({
    faceDetected: true,
    faceCentered: true,
    networkStable: true,
    micActive: true,
    fullScreen: !!document.fullscreenElement,
  });

  const [alerts, setAlerts] = useState([]);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const modelsLoadedRef = useRef(false);

  // Add/Remove Alerts
  const addAlert = (id, message, type = 'warning') => {
    setAlerts(prev => {
      if (prev.find(a => a.id === id)) return prev;
      return [...prev, { id, message, type }];
    });
  };

  const removeAlert = (id) => {
    setAlerts(prev => prev.filter(a => a.id !== id));
  };

  useEffect(() => {
    let active = true;

    // Load Models if not already loaded (they might be cached by the browser)
    const init = async () => {
      try {
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL)
        ]);
        modelsLoadedRef.current = true;
      } catch (e) {
        console.error("Monitor failed to load models", e);
      }
    };
    init();

    // Setup Mic monitoring
    const setupMic = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);
        audioContextRef.current = audioCtx;
        analyserRef.current = analyser;
        dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
        setMonitorStatus(s => ({ ...s, micActive: true }));
        removeAlert('mic');
      } catch (err) {
        setMonitorStatus(s => ({ ...s, micActive: false }));
        addAlert('mic', 'Microphone disconnected. Attempting reconnection...', 'error');
      }
    };
    setupMic();

    // Network checking loop
    const checkNetwork = async () => {
      if (!active) return;
      try {
        const start = Date.now();
        await axios.get(`${API_BASE}/interview/profile?email=ping@test.com`, { timeout: 3000 }).catch(() => null);
        const latency = Date.now() - start;
        if (latency < 3000 || navigator.onLine) {
          setMonitorStatus(s => ({ ...s, networkStable: true }));
          removeAlert('network');
        } else {
          setMonitorStatus(s => ({ ...s, networkStable: false }));
          addAlert('network', 'Network instability detected. Maintaining interview state.');
        }
      } catch (err) {
        setMonitorStatus(s => ({ ...s, networkStable: false }));
        addAlert('network', 'Network instability detected. Maintaining interview state.');
      }
      setTimeout(checkNetwork, 10000); // Check every 10s
    };
    checkNetwork();

    // Video monitoring loop
    const checkVideo = async () => {
      if (!active) return;
      if (webcamRef.current && webcamRef.current.video && modelsLoadedRef.current) {
        const video = webcamRef.current.video;
        if (video.readyState === 4) {
          try {
            const detection = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions());
            if (detection) {
              setMonitorStatus(s => ({ ...s, faceDetected: true }));
              removeAlert('face');
              
              const box = detection.box;
              const centerX = box.x + (box.width / 2);
              const isCentered = centerX > video.videoWidth * 0.15 && centerX < video.videoWidth * 0.85;
              
              setMonitorStatus(s => ({ ...s, faceCentered: isCentered }));
              if (isCentered) {
                removeAlert('center');
              } else {
                addAlert('center', 'Please return to the center of the camera.');
              }
            } else {
              setMonitorStatus(s => ({ ...s, faceDetected: false, faceCentered: false }));
              addAlert('face', 'Face not detected. Please remain visible to continue the interview.', 'error');
              removeAlert('center');
            }
          } catch (e) {
            // Ignore frame errors
          }
        }
      }
      setTimeout(checkVideo, 1500); // Check face every 1.5s
    };
    checkVideo();

    // Full screen monitoring
    const onFullScreenChange = () => {
      const isFull = !!document.fullscreenElement;
      setMonitorStatus(s => ({ ...s, fullScreen: isFull }));
    };
    
    const onFullScreenError = (e) => {
      console.error("Fullscreen error", e);
      setMonitorStatus(s => ({ ...s, fullScreen: false }));
    };

    document.addEventListener('fullscreenchange', onFullScreenChange);
    document.addEventListener('fullscreenerror', onFullScreenError);

    return () => {
      active = false;
      document.removeEventListener('fullscreenchange', onFullScreenChange);
      document.removeEventListener('fullscreenerror', onFullScreenError);
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, [webcamRef]);

  return { monitorStatus, alerts };
}
