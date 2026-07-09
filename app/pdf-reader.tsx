import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { useLocalSearchParams, router } from 'expo-router';
import { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowLeft, Bookmark } from 'lucide-react-native';
import { colors, spacing, shadows, typography } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

const PDF_ASSET_PATHS: Record<string, string> = {
  'depression-article':
    '/assets/resources/articles/Understanding_Depression_%26_How_To_Handle_It.pdf',
};

function buildReaderHtml(pdfUrl: string, isBookmarked: boolean) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0"/>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    html,body{height:100%;overflow:hidden;font-family:system-ui,sans-serif;background:#3a3a3a}
    #toolbar{
      position:fixed;top:0;left:0;right:0;z-index:100;
      display:flex;align-items:center;justify-content:space-between;
      background:#1e1e1e;padding:10px 14px;gap:8px;
      box-shadow:0 2px 8px rgba(0,0,0,0.4);
    }
    .btn{
      background:#2d2d2d;border:none;color:#fff;
      padding:8px 14px;border-radius:8px;cursor:pointer;
      font-size:18px;min-width:44px;display:flex;align-items:center;justify-content:center;
      transition:background 0.15s;user-select:none;-webkit-user-select:none;
    }
    .btn:active,.btn:hover{background:#3d3d3d}
    #page-info{color:#ccc;font-size:13px;min-width:60px;text-align:center;flex-shrink:0}
    #zoom-info{color:#aaa;font-size:12px;min-width:46px;text-align:center;flex-shrink:0}
    .sep{color:#444;font-size:20px;flex-shrink:0}
    #bm-btn{background:none;border:none;cursor:pointer;padding:6px 8px;font-size:22px;line-height:1;transition:transform 0.15s}
    #bm-btn:active{transform:scale(0.85)}
    #canvas-wrap{
      position:absolute;top:58px;bottom:0;left:0;right:0;
      overflow:auto;display:flex;justify-content:center;
      background:#525659;padding:16px;
    }
    canvas{display:block;box-shadow:0 4px 20px rgba(0,0,0,0.5);background:#fff;max-width:100%}
    #loader{
      position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);
      color:#aaa;font-size:14px;display:flex;flex-direction:column;align-items:center;gap:12px
    }
    .spinner{width:36px;height:36px;border:3px solid #555;border-top-color:#00796B;border-radius:50%;animation:spin 0.8s linear infinite}
    @keyframes spin{to{transform:rotate(360deg)}}
  </style>
</head>
<body>
  <div id="toolbar">
    <button class="btn" id="prev-btn" onclick="prevPage()">&#8249;</button>
    <span id="page-info">— / —</span>
    <button class="btn" id="next-btn" onclick="nextPage()">&#8250;</button>
    <span class="sep">|</span>
    <button class="btn" onclick="zoomOut()">&#8722;</button>
    <span id="zoom-info">150%</span>
    <button class="btn" onclick="zoomIn()">&#43;</button>
    <span class="sep">|</span>
    <button id="bm-btn" onclick="toggleBookmark()">${isBookmarked ? '🔖' : '🏷️'}</button>
  </div>
  <div id="canvas-wrap">
    <div id="loader"><div class="spinner"></div><span>Loading PDF…</span></div>
    <canvas id="pdf-canvas" style="display:none"></canvas>
  </div>
  <script>
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    var pdfDoc=null,page=1,total=0,scale=1.5,rendering=false,isBookmarked=${isBookmarked};
    var canvas=document.getElementById('pdf-canvas'),ctx=canvas.getContext('2d');
    var loader=document.getElementById('loader'),pageInfo=document.getElementById('page-info');
    var zoomInfo=document.getElementById('zoom-info'),bmBtn=document.getElementById('bm-btn');
    var prevBtn=document.getElementById('prev-btn'),nextBtn=document.getElementById('next-btn');
    function post(o){if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(JSON.stringify(o));}
    function updateUI(){
      pageInfo.textContent=total?page+' / '+total:'— / —';
      zoomInfo.textContent=Math.round(scale*100)+'%';
      prevBtn.style.opacity=page<=1?'0.3':'1';
      nextBtn.style.opacity=page>=total?'0.3':'1';
      bmBtn.textContent=isBookmarked?'🔖':'🏷️';
    }
    function render(n){
      if(!pdfDoc||rendering)return;
      rendering=true;
      pdfDoc.getPage(n).then(function(p){
        var vp=p.getViewport({scale:scale});
        canvas.height=vp.height;canvas.width=vp.width;
        p.render({canvasContext:ctx,viewport:vp}).promise.then(function(){
          rendering=false;
          loader.style.display='none';canvas.style.display='block';
          updateUI();
          post({type:'pageInfo',current:page,total:total});
        });
      });
    }
    pdfjsLib.getDocument('${pdfUrl}').promise.then(function(doc){
      pdfDoc=doc;total=doc.numPages;render(page);
    }).catch(function(){loader.innerHTML='<span style="color:#f99;font-size:13px">Could not load PDF.</span>';});
    function zoomIn(){scale=Math.min(+(scale+0.25).toFixed(2),3.0);render(page);}
    function zoomOut(){scale=Math.max(+(scale-0.25).toFixed(2),0.5);render(page);}
    function nextPage(){if(page<total){page++;render(page);}}
    function prevPage(){if(page>1){page--;render(page);}}
    function toggleBookmark(){isBookmarked=!isBookmarked;updateUI();post({type:'bookmark',value:isBookmarked});}
    window.setBookmark=function(v){isBookmarked=!!v;updateUI();};
  </script>
</body>
</html>`;
}

export default function PdfReaderScreen() {
  const { resourceId, title, pdfKey } = useLocalSearchParams<{
    resourceId: string;
    title: string;
    pdfKey: string;
  }>();
  const { user } = useAuth();
  const webViewRef = useRef<WebView>(null);

  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkId, setBookmarkId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const pdfUrl = pdfKey ? PDF_ASSET_PATHS[pdfKey] ?? null : null;

  useEffect(() => {
    if (!user || !resourceId) return;
    supabase
      .from('resource_bookmarks')
      .select('id')
      .eq('user_id', user.id)
      .eq('resource_id', resourceId)
      .maybeSingle()
      .then(({ data }) => {
        if (data) { setIsBookmarked(true); setBookmarkId(data.id); }
      });
  }, [user, resourceId]);

  const handleBookmarkToggle = useCallback(async (value: boolean) => {
    if (!user || !resourceId) return;
    if (value) {
      const { data } = await supabase
        .from('resource_bookmarks')
        .insert({ user_id: user.id, resource_id: resourceId })
        .select('id').single();
      if (data) setBookmarkId(data.id);
      setIsBookmarked(true);
    } else {
      if (bookmarkId) {
        await supabase.from('resource_bookmarks').delete().eq('id', bookmarkId);
        setBookmarkId(null);
      }
      setIsBookmarked(false);
    }
  }, [user, resourceId, bookmarkId]);

  const onMessage = useCallback((e: { nativeEvent: { data: string } }) => {
    try {
      const msg = JSON.parse(e.nativeEvent.data);
      if (msg.type === 'bookmark') handleBookmarkToggle(msg.value);
    } catch {}
  }, [handleBookmarkToggle]);

  if (!pdfUrl) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>PDF not available.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <ArrowLeft color={colors.text} size={22} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{title ?? 'Article'}</Text>
        <View style={styles.bmIndicator}>
          <Bookmark
            color={isBookmarked ? colors.primary : colors.textSecondary}
            size={20}
            fill={isBookmarked ? colors.primary : 'none'}
          />
        </View>
      </View>
      <WebView
        ref={webViewRef}
        style={styles.webview}
        source={{ html: buildReaderHtml(pdfUrl, isBookmarked) }}
        onMessage={onMessage}
        javaScriptEnabled
        allowFileAccess
        originWhitelist={['*']}
        onLoadEnd={() => setLoading(false)}
      />
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    ...shadows.sm,
  },
  backBtn: { padding: 4, marginRight: spacing.sm },
  headerTitle: {
    flex: 1,
    fontSize: typography.fontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
  bmIndicator: { padding: 4 },
  webview: { flex: 1, backgroundColor: '#525659' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: colors.textSecondary, fontSize: typography.fontSize.md },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(245,245,245,0.75)',
  },
});
