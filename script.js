(() => {
  const C = window.INVITE || {};
  const $ = id => document.getElementById(id);

  // 1. 날짜 및 시간 계산
  const targetDate = new Date(C.date || "2026-12-10T15:00:00+09:00");
  const DOW = ["일", "월", "화", "수", "목", "금", "토"];

  // 한국 시간(KST) 기준 날짜 부품 추출
  const kstTime = new Date(targetDate.getTime() + 9 * 3600e3);
  const Y = kstTime.getUTCFullYear();
  const M = kstTime.getUTCMonth();
  const D = kstTime.getUTCDate();
  const W = kstTime.getUTCDay();

  // 2. 기본 정보 바인딩
  if ($("mainTitle")) $("mainTitle").textContent = C.title || "whynot year-end party";
  if ($("mainSubtitle")) $("mainSubtitle").textContent = C.subtitle || "2026 와이낫 송년회";
  if ($("coverDateBadge")) $("coverDateBadge").textContent = `${Y}. ${M + 1}. ${D} (${DOW[W]}) · ${C.timeDesc || ""}`;

  if ($("greetingText")) $("greetingText").textContent = (C.greeting || []).join("\n");
  if ($("dateDisplay")) $("dateDisplay").textContent = `${Y}년 ${M + 1}월 ${D}일 ${DOW[W]}요일`;
  if ($("timeDisplay")) $("timeDisplay").textContent = C.timeDesc || "";

  if ($("attendeesText")) $("attendeesText").textContent = C.attendees || "16명";
  if ($("feeText")) $("feeText").textContent = C.fee || "50,000원";

  if ($("accountDisplay") && C.account) {
    $("accountDisplay").textContent = `${C.account.bank} ${C.account.number} (예금주: ${C.account.holder})`;
  }

  if ($("venueName")) $("venueName").textContent = C.venue || "곤잠펜션";
  if ($("addressText")) $("addressText").textContent = C.address || "";

  // 3. 타임테이블 렌더링
  const ttList = $("ttList");
  if (ttList && C.timetable) {
    ttList.innerHTML = C.timetable.map(t => `
      <li class="tt-item">
        <div class="tt-time">${t.time}</div>
        <div class="tt-dot"></div>
        <div class="tt-box">
          <div class="tt-title">${t.title}</div>
          ${t.desc ? `<div class="tt-desc">${t.desc}</div>` : ""}
        </div>
      </li>
    `).join("");
  }

  // 4. 준비물 및 안내 카드 렌더링
  const prepList = $("prepList");
  if (prepList && C.preparation) {
    prepList.innerHTML = C.preparation.map(p => `
      <div class="info-card reveal">
        <div class="info-header">
          <span class="info-icon">${p.icon}</span>
          <span class="info-title">${p.title}</span>
        </div>
        <p class="info-desc">${p.desc}</p>
      </div>
    `).join("");
  }

  // 5. 달력 렌더링
  const calGrid = $("calGrid");
  const calHeader = $("calHeader");
  if (calGrid && calHeader) {
    calHeader.textContent = `${Y}. ${String(M + 1).padStart(2, "0")}`;
    const firstDay = new Date(Date.UTC(Y, M, 1)).getUTCDay();
    const totalDays = new Date(Date.UTC(Y, M + 1, 0)).getUTCDate();

    let gridHtml = DOW.map((dow, idx) => `<span class="dow ${idx === 0 ? "sun" : ""}">${dow}</span>`).join("");
    gridHtml += "<span></span>".repeat(firstDay);

    for (let day = 1; day <= totalDays; day++) {
      const isEventDay = day === D;
      const isSunday = (firstDay + day - 1) % 7 === 0;
      gridHtml += `<span class="${isEventDay ? "on" : ""} ${isSunday ? "sun" : ""}">${day}</span>`;
    }
    calGrid.innerHTML = gridHtml;
  }

  // 6. D-day 및 실시간 카운트다운
  const ddayBadge = $("ddayBadge");
  const countdownBox = $("countdownBox");

  const updateCountdown = () => {
    const now = Date.now();
    const diffMs = targetDate.getTime() - now;

    // D-Day 일수 계산 (KST 날짜 기준)
    const kstDay = t => Math.floor((t + 9 * 3600e3) / 86400e3);
    const dayDiff = kstDay(targetDate.getTime()) - kstDay(now);

    if (ddayBadge) {
      if (dayDiff > 0) {
        ddayBadge.innerHTML = `파티까지 <b>D-${dayDiff}</b>`;
      } else if (dayDiff === 0) {
        ddayBadge.innerHTML = `🎉 <b>D-DAY</b> 오늘이에요!`;
      } else {
        ddayBadge.innerHTML = `🎄 파티가 종료되었습니다`;
      }
    }

    if (countdownBox) {
      const remain = Math.max(0, diffMs);
      const units = [
        ["일", 86400],
        ["시간", 3600],
        ["분", 60],
        ["초", 1]
      ].map(([label, sec]) => [
        label,
        Math.floor(remain / 1000 / sec) % (sec === 86400 ? 1e9 : sec === 3600 ? 24 : 60)
      ]);

      countdownBox.innerHTML = units.map(([label, val]) => `
        <div class="countdown-unit">
          <b>${String(val).padStart(2, "0")}</b>
          <small>${label}</small>
        </div>
      `).join("");
    }
  };

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 7. 지도 및 길찾기 링크
  const query = encodeURIComponent(C.mapQuery || C.address || "곤잠펜션");
  if ($("mapFrame")) {
    $("mapFrame").src = `https://www.google.com/maps?q=${query}&hl=ko&z=16&output=embed`;
  }
  if ($("linkNaver")) {
    $("linkNaver").href = `https://map.naver.com/p/search/${query}`;
  }
  if ($("linkKakao")) {
    $("linkKakao").href = `https://map.kakao.com/link/search/${query}`;
  }
  if ($("linkGoogle")) {
    $("linkGoogle").href = `https://www.google.com/maps/search/?api=1&query=${query}`;
  }

  // 8. 복사 기능 & 토스트
  const showToast = message => {
    const toast = $("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2000);
  };

  const copyText = async text => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {}
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const res = document.execCommand("copy");
      document.body.removeChild(ta);
      return res || true;
    } catch {
      return false;
    }
  };

  if ($("copyAddressBtn")) {
    $("copyAddressBtn").onclick = async () => {
      const ok = await copyText(C.address || "");
      showToast(ok ? "주소가 복사되었습니다 📋" : "복사에 실패했습니다");
    };
  }

  if ($("copyAccountBtn") && C.account) {
    $("copyAccountBtn").onclick = async () => {
      const ok = await copyText(`${C.account.bank} ${C.account.number}`);
      showToast(ok ? "계좌번호가 복사되었습니다 💰" : "복사에 실패했습니다");
    };
  }

  // 9. 스크롤 인터랙션 (IntersectionObserver)
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll(".reveal").forEach((el, idx) => {
      if (el.closest(".cover")) {
        el.style.transitionDelay = `${idx * 0.15}s`;
      }
      io.observe(el);
    });
  }

  // 10. 눈 내리는 애니메이션 (Canvas Snow Effect)
  const cv = $("snow");
  if (cv && cv.getContext) {
    const cx = cv.getContext("2d");
    let w, h;
    const flakes = [];

    const resize = () => {
      w = cv.width = window.innerWidth;
      h = cv.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 50; i++) {
      flakes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 2.2 + 0.8,
        speed: Math.random() * 0.7 + 0.3,
        swing: Math.random() * 6
      });
    }

    const renderSnow = () => {
      cx.clearRect(0, 0, w, h);
      cx.fillStyle = "rgba(255, 255, 255, 0.85)";

      flakes.forEach(f => {
        f.y += f.speed;
        f.swing += 0.015;
        f.x += Math.sin(f.swing) * 0.5;

        if (f.y > h) {
          f.y = -6;
          f.x = Math.random() * w;
        }

        cx.beginPath();
        cx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        cx.fill();
      });

      requestAnimationFrame(renderSnow);
    };

    renderSnow();
  }
})();
