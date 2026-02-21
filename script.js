// ===== Helper Functions =====

function textToBinary(text) {

  return text.split('').map(c =>

    c.charCodeAt(0).toString(2).padStart(8, '0')

  ).join('') + "11111110"; // delimiter

}

function binaryToText(binary) {

  let chars = [];

  for (let i = 0; i < binary.length; i += 8) {

    let byte = binary.substr(i, 8);

    if (byte === "11111110") break;

    chars.push(String.fromCharCode(parseInt(byte, 2)));

  }

  return chars.join('');

}

// Deterministic pseudo-random for bit scattering

function pseudoRandom(i, total) {

  let val = (i * 7 + 13) % (total * 3);

  let pixelIndex = Math.floor(val / 3);

  let channel = val % 3;

  return [pixelIndex, channel];

}

// ===== DOM Elements =====

const fileInput = document.getElementById('imageInput');

const dropArea = document.getElementById('dropArea');

const actionBtn = document.getElementById('actionBtn');

const statusDiv = document.getElementById('status');

const downloadBtn = document.getElementById('downloadBtn');

const secretMessage = document.getElementById('secretMessage');

const uploadPreview = document.getElementById('uploadPreview');

const encodeTab = document.getElementById('encodeTab');

const decodeTab = document.getElementById('decodeTab');

// ===== Drag & Drop =====

dropArea.addEventListener('click', () => fileInput.click());

dropArea.addEventListener('dragover', e => e.preventDefault());

dropArea.addEventListener('drop', e => {

  e.preventDefault();

  fileInput.files = e.dataTransfer.files;

  showUploadPreview();

});

fileInput.addEventListener('change', showUploadPreview);

function showUploadPreview() {

  const file = fileInput.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = e => {

    uploadPreview.src = e.target.result;

    uploadPreview.style.display = "block";

  };

  reader.readAsDataURL(file);

}

// ===== Tab Switching =====

encodeTab.addEventListener('click', () => {

  encodeTab.classList.add('active');

  decodeTab.classList.remove('active');

  actionBtn.innerText = "Encode Image";

  secretMessage.style.display = "block";

  downloadBtn.style.display = "none";

  statusDiv.innerText = "";

});

decodeTab.addEventListener('click', () => {

  decodeTab.classList.add('active');

  encodeTab.classList.remove('active');

  actionBtn.innerText = "Decode Image";

  secretMessage.style.display = "none";

  downloadBtn.style.display = "none";

  statusDiv.innerText = "";

});

// ===== Encode / Decode =====

actionBtn.addEventListener('click', () => {

  if (actionBtn.innerText.includes("Encode")) encode();

  else decode();

});

function encode() {

  const file = fileInput.files[0];

  const message = secretMessage.value;

  if (!file || !message) return alert("Select image and enter message.");

  const reader = new FileReader();

  const img = new Image();

  reader.onload = e => img.src = e.target.result;

  img.onload = () => {

    const canvas = document.getElementById('canvas');

    const ctx = canvas.getContext('2d');

    canvas.width = img.width;

    canvas.height = img.height;

    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    const data = imageData.data;

    const totalPixels = data.length / 4;

    let binary = textToBinary(message);

    for (let i = 0; i < binary.length; i++) {

      let [pixelIndex, channel] = pseudoRandom(i, totalPixels);

      const dataIndex = pixelIndex * 4 + channel;

      data[dataIndex] = (data[dataIndex] & ~1) | parseInt(binary[i]);

    }

    ctx.putImageData(imageData, 0, 0);

    const dataURL = canvas.toDataURL("image/png");

    let parts = file.name.split('.');

    let ext = parts.pop();

    let baseName = parts.join('.');

    const downloadName = baseName + "e." + ext;

    downloadBtn.style.display = "block";

    downloadBtn.onclick = () => {

      const a = document.createElement('a');

      a.href = dataURL;

      a.download = downloadName;

      document.body.appendChild(a);

      a.click();

      document.body.removeChild(a);

    };

    statusDiv.innerText = "Encoding complete! Click the button below to download.";

  };

  reader.readAsDataURL(file);

}

function decode() {

  const file = fileInput.files[0];

  if (!file) return alert("Select image to decode.");

  const reader = new FileReader();

  const img = new Image();

  reader.onload = e => img.src = e.target.result;

  img.onload = () => {

    const canvas = document.getElementById('canvas');

    const ctx = canvas.getContext('2d');

    canvas.width = img.width;

    canvas.height = img.height;

    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    const data = imageData.data;

    const totalPixels = data.length / 4;

    let binary = "";

    for (let i = 0; i < totalPixels * 3; i++) {

      let [pixelIndex, channel] = pseudoRandom(i, totalPixels);

      const dataIndex = pixelIndex * 4 + channel;

      binary += (data[dataIndex] & 1).toString();

      if (binary.endsWith("11111110")) break;

    }

    const decodedMessage = binaryToText(binary);

    statusDiv.innerText = "Decoded message: " + decodedMessage;

    alert("Decoded message: " + decodedMessage);

  };

  reader.readAsDataURL(file);

}
