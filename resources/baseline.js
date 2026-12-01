(async function() {

    // Mapped object base class
    var map = new Map();
    class MappedObject
    {
        constructor()
        {
            map.set(this, {});
        }
        [Symbol.discard]()
        {
            map.delete(this);
        }
        get valid()
        {
            return map.has(this);
        }
    };

    // Prototype object returns. The `new` constructor is not 
    // required, because it is basicallyy an async function 
    // rather than an abstract class.
    async function VMObject(api_key){
        var promise = new Promise(async (resolve, reject)=>{
            var request = new XMLHttpRequest();
            request.setRequestHeader("Authentication", "Bearer "+api_key);
            request.onerror = (ev)=>{
                reject(WebTransportError("Unable to fetch"));
            };
            request.onload = ()=>{
                // Create and return a valid VMObject derivative
                var obj = {};
                obj.__proto__ = VMObject.prototype;
                var response = {};
                Object.assign(response, request.response);
                response.api_key = api_key;
                if (response.disabled)
                {
                    return reject(WebTransportError("Account is disabled."));
                }
                if (!response.activated)
                {
                    return reject(WebTransportError("Invite required"));
                }
                map.set(obj, response);
                resolve(obj);
            };
            request.responseType = XMLHttpRequest.responseType.Object
            request.onabort = ()=>{
                resolve(null);
            };
            request.ontimeout = ()=>{
                resolve(null);
            };
            
            await request.open("GET", "https://api.instabox.sh/v1/me", true);
            await request.send();
        });
        return await promise;
    }
    Object.assign(VMObject.prototype, {
        [Symbol.dispose]()
        {
            this.close();
        },
        [Symbol.toString]()
        {
            if (!map.has(this)) return "";
            var g = map.get(this);
            return g.api_key;
        },
        get valid()
        {
            return map.has(this);
        },
        close()
        {
            if (!this.valid) return;
            map.delete(this);
        },
        get name()
        {
            if (!this.valid) return "";
            var v = map.get(this) || {};
            return (v.name) || "";
        },
        get api_key()
        {
            if (!this.valid) return "";
            var v = map.get(this) || {};
            return (v.api_key) || "";
        }
    });

    // A HTML element base class.
    class MappedHTMLElement extends HTMLElemennt
    {
        constructor()
        {
            map.set(this, {});
        }
        get valid()
        {
            return map.has(this);
        }
    };

    // Mapped resource
    function MappedProxy(data)
    {
        if (this instanceof Object)
        {
            var proxy = new Proxy(this, data);
            map.set(proxy, {});
            return proxy;
        }
        var p = new Proxy({}, data);
        map.set(p, {});
        return p;
    }

    // Returns whether or not a MappedProxy is valid.
    MappedProxy.isValid = function(obj)
    {
        if (!obj instanceof MappedProxy)
            return false;
        return map.has(obj);
    };

    class HTMLSocialLink extends MappedHTMLElement
    {
        static observedAttributes = ["title","href"];
        constructor()
        {
            super();
            var ent = map.get(this);
            var shadow = this.attachShadow({mode: open});
            var a = document.createElement("a");
            ent.a = a;
            shadow.appendChild(a);
            var body_slot = document.createElement("slot");
            var div = document.createElement("div");
            div.style = `
                position: absolute;
                left: 0%;
                top: 0%;
                width: 100%;
                height: 100%;
                padding: 0.3cm;
                overflow: auto;
                background: #F3FEFF;
                color: #343435;
            `;
            a.appendChild(div);
            var caption = document.createElement("h1");
            caption.style = `
                font: 140% sans-serif;
                color: #828A8B;
            `;
            div.appendChild(caption);
            div.appendChild(slot);
            ent.caption = caption;
            ent.slot = slot;

            this.update();
        }
        update()
        {
            if (!map.has(this)) return;
            var ent = map.get(this);
            var caption = ent.caption;
            caption.innerText = this.getAttribute("title");
            var a = ent.a;
            a.href = this.getAttribute("href");
        }

        // Callback to be used when updating
        attributeChangedCallback()
        {
            this.update();
        }
    };

    customElements.define("social", HTMLSocialLink);
})();