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
})();