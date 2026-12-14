(() => {
    const canvas = document.querySelector("#seo-hero-map");
    if (!(canvas instanceof HTMLCanvasElement)) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nodes = [{ name: "Home", point: [0, 0, 0], url: "index.html", color: "#F5F3EC" }];
    const tour = [0];
    const addCluster = (name, url, point, color, directory, pages) => {
        const hub = nodes.push({ name, url, point, color, parent: 0 }) - 1;
        tour.push(hub);
        pages.forEach(([label, file], index) => {
            const y = 1 - 2 * (index + 0.5) / pages.length;
            const radius = Math.sqrt(1 - y * y);
            const angle = index * 2.4;
            const child = nodes.push({
                name: label,
                url: `${directory}${file}.html`,
                color,
                parent: hub,
                point: [
                    point[0] + Math.cos(angle) * radius * 90,
                    point[1] + y * 110,
                    Math.sin(angle) * radius * 90
                ]
            }) - 1;
            tour.push(child, hub);
        });
        tour.push(0);
    };

    addCluster("Services", "#services", [-105, -25, 0], "#2DD4BF", "services/", [
        ["Technical", "technical-seo"],
        ["On-Page", "on-page-seo"],
        ["Off-Page", "off-page-seo"],
        ["Local", "local-seo"],
        ["Programmatic", "programmatic-seo"],
        ["Keywords", "keyword-research"],
        ["Automation", "seo-automation"],
        ["Audit", "seo-audit"],
        ["Reporting", "seo-reporting"],
        ["Hyderabad", "seo-specialist-hyderabad"],
        ["International", "international-seo"]
    ]);
    addCluster("Case studies", "case-studies/index.html", [115, 55, 0], "#F5C04E", "case-studies/", [
        ["Healthcare", "case-study-healthcare-seo"],
        ["Tech SEO", "case-study-technical-seo"],
        ["Python SEO", "case-study-seo-automation"]
    ]);

    let width = 0;
    let height = 0;
    let isMobile = false;
    let rotation = 0.4;
    let tilt = -0.2;
    let targetTilt = -0.2;
    let elapsed = 0;
    let previousFrame = 0;
    let hoveredNode = -1;
    let pointerDown = null;
    let isVisible = true;
    const visited = new Set(reducedMotion ? nodes.map((_, index) => index) : [0]);
    const trail = [];

    const project = ([x, y, z]) => {
        const rotatedX = x * Math.cos(rotation) - z * Math.sin(rotation);
        const rotatedZ = x * Math.sin(rotation) + z * Math.cos(rotation);
        const rotatedY = y * Math.cos(tilt) - rotatedZ * Math.sin(tilt);
        const depth = y * Math.sin(tilt) + rotatedZ * Math.cos(tilt);
        const perspective = 520 / (520 + depth);
        const fit = Math.min(width / 480, height / 390);
        return {
            x: width * 0.5 + rotatedX * perspective * fit,
            y: height * 0.5 + rotatedY * perspective * fit,
            scale: perspective * Math.max(0.8, fit * 0.8),
            depth: perspective
        };
    };

    const glow = (x, y, radius, color, alpha) => {
        const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, color);
        gradient.addColorStop(1, `${color}00`);
        context.globalAlpha = alpha;
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = 1;
    };

    const drawLine = (start, end, color, lineWidth, alpha) => {
        context.globalAlpha = alpha;
        context.strokeStyle = color;
        context.lineWidth = lineWidth;
        context.beginPath();
        context.moveTo(start.x, start.y);
        context.lineTo(end.x, end.y);
        context.stroke();
        context.globalAlpha = 1;
    };

    const draw = () => {
        width = canvas.clientWidth;
        height = canvas.clientHeight;
        if (!width || !height) return;
        isMobile = width <= 400;
        const pixelRatio = window.devicePixelRatio || 1;
        if (canvas.width !== Math.round(width * pixelRatio) ||
            canvas.height !== Math.round(height * pixelRatio)) {
            canvas.width = Math.round(width * pixelRatio);
            canvas.height = Math.round(height * pixelRatio);
        }
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        context.clearRect(0, 0, width, height);

        const progress = elapsed / 0.55;
        const segmentIndex = Math.floor(progress) % (tour.length - 1);
        const segment = progress % 1;
        const eased = segment * segment * (3 - 2 * segment);
        const start = nodes[tour[segmentIndex]].point;
        const end = nodes[tour[segmentIndex + 1]].point;
        const position = start.map((value, axis) => value + (end[axis] - value) * eased);
        position[1] -= Math.sin(segment * Math.PI) * 18;
        const currentNode = tour[segmentIndex + 1];
        if (segment > 0.85) visited.add(currentNode);

        const projectedNodes = nodes.map(node => project(node.point));
        context.globalCompositeOperation = "lighter";
        const particleCount = isMobile ? 50 : 140;
        for (let particle = 0; particle < particleCount; particle += 1) {
            const point = project([
                (particle * 97) % 520 - 260,
                (particle * 53) % 340 - 170,
                (particle * 71) % 420 - 210
            ]);
            context.fillStyle = "rgba(220,239,234,.2)";
            context.fillRect(point.x, point.y, 2 * point.depth, 2 * point.depth);
        }
        nodes.forEach((node, index) => {
            if (!index) return;
            drawLine(
                projectedNodes[node.parent],
                projectedNodes[index],
                visited.has(index) ? node.color : "#4F5762",
                visited.has(index) ? 1.6 : 1,
                visited.has(index) ? 0.55 : 0.5
            );
        });
        nodes.forEach((node, index) => {
            const point = projectedNodes[index];
            const radius = (index && node.parent ? 4 : 8) *
                point.scale * (index === hoveredNode ? 1.7 : 1);
            if (visited.has(index)) glow(point.x, point.y, radius * 4, node.color, 0.45);
            context.fillStyle = visited.has(index) ? node.color : "#4F5762";
            context.beginPath();
            context.arc(point.x, point.y, radius, 0, Math.PI * 2);
            context.fill();
        });
        if (!reducedMotion) {
            trail.push(position);
            if (trail.length > 24) trail.shift();
            trail.forEach((point, index) => {
                const projected = project(point);
                glow(projected.x, projected.y, 2 + index * 0.3, "#F5C04E", index / 30);
            });
        }
        context.globalCompositeOperation = "source-over";
        context.textAlign = "center";
        nodes.forEach((node, index) => {
            const point = projectedNodes[index];
            const isHub = !index || !node.parent;
            const isCurrent = !reducedMotion && index === currentNode;
            if (!(isHub || isCurrent || index === hoveredNode || (!isMobile && point.depth > 1.05))) return;
            context.font = `500 ${isHub ? 13 : 11}px "JetBrains Mono", monospace`;
            context.fillStyle = "#F5F3EC";
            context.fillText(node.name, point.x, point.y - 14 * point.scale);
        });

        if (!reducedMotion) {
            const marker = project(position);
            glow(marker.x, marker.y, 26, "#F5C04E", 0.8);
            context.fillStyle = "#F5F3EC";
            context.strokeStyle = "#E3B04B";
            context.lineWidth = 2;
            context.beginPath();
            context.ellipse(marker.x, marker.y, 9, 7, 0, 0, Math.PI * 2);
            context.fill();
            context.stroke();
            context.fillStyle = "#12161C";
            [-3, 3].forEach(offset => {
                context.beginPath();
                context.arc(marker.x + offset, marker.y, 1.8, 0, Math.PI * 2);
                context.fill();
            });
            const flap = Math.sin(elapsed * 30) * 4;
            [-1, 1].forEach(side => drawLine(
                { x: marker.x + side * 9, y: marker.y },
                { x: marker.x + side * 17, y: marker.y - 5 + flap },
                "#DCEFEA",
                2.5,
                0.9
            ));
        }
    };

    const pickNode = event => {
        const bounds = canvas.getBoundingClientRect();
        let closest = -1;
        let distance = 24;
        nodes.forEach((node, index) => {
            const point = project(node.point);
            const candidateDistance = Math.hypot(
                point.x - (event.clientX - bounds.left),
                point.y - (event.clientY - bounds.top)
            );
            if (candidateDistance < distance) {
                distance = candidateDistance;
                closest = index;
            }
        });
        return closest;
    };

    canvas.addEventListener("pointerdown", event => {
        pointerDown = [event.clientX, event.clientY];
    });
    canvas.addEventListener("pointermove", event => {
        if (event.pointerType !== "mouse") return;
        hoveredNode = pickNode(event);
        canvas.style.cursor = hoveredNode < 0 ? "" : "pointer";
        targetTilt = -0.2 + (event.clientY / window.innerHeight - 0.5) * 0.4;
        if (reducedMotion) draw();
    });
    canvas.addEventListener("pointerup", event => {
        if (!pointerDown || Math.hypot(
            event.clientX - pointerDown[0],
            event.clientY - pointerDown[1]
        ) > 8) {
            pointerDown = null;
            return;
        }
        pointerDown = null;
        const index = pickNode(event);
        if (index >= 0) window.location.href = nodes[index].url;
    });
    canvas.addEventListener("pointerleave", event => {
        if (event.pointerType === "mouse") {
            hoveredNode = -1;
            canvas.style.cursor = "";
        }
    });
    window.addEventListener("resize", draw, { passive: true });

    if (reducedMotion) {
        draw();
        return;
    }

    let observer;
    if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
        });
        observer.observe(canvas);
    }
    const animate = now => {
        const delta = Math.min(0.05, (now - (previousFrame || now)) / 1000);
        previousFrame = now;
        if (isVisible) {
            elapsed += delta;
            if (hoveredNode < 0) rotation += delta * 0.15;
            tilt += (targetTilt - tilt) * 0.04;
            draw();
        }
        window.requestAnimationFrame(animate);
    };
    window.requestAnimationFrame(animate);
    window.addEventListener("pagehide", () => {
        if (observer) observer.disconnect();
    }, { once: true });
})();
